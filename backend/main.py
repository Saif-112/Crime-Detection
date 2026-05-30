from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import asyncio
import json
import random
import math
import time
import base64
from datetime import datetime, timedelta
from typing import Optional
import uuid

app = FastAPI(title="Crime Detection API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory store ──────────────────────────────────────────────────────────

incidents: list[dict] = []
stream_sessions: dict[str, dict] = {}

BEHAVIOR_LABELS = [
    "Normal Activity",
    "Suspicious Loitering",
    "Physical Altercation",
    "Unauthorized Access",
    "Abnormal Running",
    "Weapon Detection",
    "Crowd Aggression",
    "Vandalism",
]

SEVERITY_MAP = {
    "Normal Activity": "none",
    "Suspicious Loitering": "low",
    "Physical Altercation": "critical",
    "Unauthorized Access": "medium",
    "Abnormal Running": "low",
    "Weapon Detection": "critical",
    "Crowd Aggression": "high",
    "Vandalism": "medium",
}

ZONES = ["Zone A - Entrance", "Zone B - Corridor", "Zone C - Parking", "Zone D - Perimeter"]


def _seed_incidents():
    now = datetime.utcnow()
    for i in range(12):
        label = random.choice(BEHAVIOR_LABELS[1:])
        ts = now - timedelta(minutes=random.randint(1, 720))
        incidents.append({
            "id": str(uuid.uuid4()),
            "timestamp": ts.isoformat() + "Z",
            "behavior": label,
            "severity": SEVERITY_MAP[label],
            "confidence": round(random.uniform(0.72, 0.99), 3),
            "zone": random.choice(ZONES),
            "camera_id": f"CAM-{random.randint(1, 8):02d}",
            "resolved": random.choice([True, False]),
            "frame_index": random.randint(100, 9000),
        })
    incidents.sort(key=lambda x: x["timestamp"], reverse=True)

_seed_incidents()


# ── REST endpoints ───────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "model": "LSTM+RNN v2.3", "mediapipe": "0.10.x"}


@app.get("/api/incidents")
def get_incidents(limit: int = 50, severity: Optional[str] = None):
    result = incidents
    if severity and severity != "all":
        result = [i for i in incidents if i["severity"] == severity]
    return {"incidents": result[:limit], "total": len(result)}


@app.get("/api/incidents/{incident_id}")
def get_incident(incident_id: str):
    for inc in incidents:
        if inc["id"] == incident_id:
            return inc
    raise HTTPException(status_code=404, detail="Incident not found")


@app.patch("/api/incidents/{incident_id}/resolve")
def resolve_incident(incident_id: str):
    for inc in incidents:
        if inc["id"] == incident_id:
            inc["resolved"] = True
            return inc
    raise HTTPException(status_code=404, detail="Incident not found")


@app.get("/api/stats")
def get_stats():
    total = len(incidents)
    resolved = sum(1 for i in incidents if i["resolved"])
    by_severity = {}
    by_behavior = {}
    for inc in incidents:
        s = inc["severity"]
        b = inc["behavior"]
        by_severity[s] = by_severity.get(s, 0) + 1
        by_behavior[b] = by_behavior.get(b, 0) + 1

    hourly = []
    now = datetime.utcnow()
    for h in range(23, -1, -1):
        ts = now - timedelta(hours=h)
        label = ts.strftime("%H:00")
        count = sum(
            1 for i in incidents
            if abs((datetime.fromisoformat(i["timestamp"].rstrip("Z")) - ts).total_seconds()) < 3600
        )
        hourly.append({"hour": label, "count": count})

    return {
        "total_incidents": total,
        "resolved": resolved,
        "active": total - resolved,
        "avg_confidence": round(sum(i["confidence"] for i in incidents) / max(total, 1), 3),
        "by_severity": by_severity,
        "by_behavior": by_behavior,
        "hourly_activity": hourly,
        "model_accuracy": 0.9423,
        "fps": 28.4,
        "cameras_online": 7,
        "cameras_total": 8,
    }


@app.post("/api/analyze/upload")
async def analyze_upload(file: UploadFile = File(...)):
    """Simulate analysis of an uploaded video frame/clip."""
    await asyncio.sleep(1.2)  # simulate inference
    content = await file.read()
    label = random.choice(BEHAVIOR_LABELS)
    confidence = round(random.uniform(0.68, 0.98), 3)
    keypoints = [
        {"name": kp, "x": round(random.uniform(0.1, 0.9), 3), "y": round(random.uniform(0.1, 0.9), 3), "visibility": round(random.uniform(0.7, 1.0), 3)}
        for kp in ["nose", "left_shoulder", "right_shoulder", "left_elbow", "right_elbow",
                   "left_wrist", "right_wrist", "left_hip", "right_hip", "left_knee",
                   "right_knee", "left_ankle", "right_ankle"]
    ]
    lstm_seq = [round(random.uniform(-1, 1), 4) for _ in range(16)]
    result = {
        "id": str(uuid.uuid4()),
        "filename": file.filename,
        "behavior": label,
        "severity": SEVERITY_MAP[label],
        "confidence": confidence,
        "keypoints_detected": len(keypoints),
        "keypoints": keypoints,
        "lstm_sequence_preview": lstm_seq,
        "inference_time_ms": round(random.uniform(34, 120), 1),
        "frame_count": random.randint(30, 300),
        "model_version": "LSTM-v2.3 + RNN-v1.8",
        "timestamp": datetime.utcnow().isoformat() + "Z",
    }
    if label != "Normal Activity":
        result["zone"] = random.choice(ZONES)
        result["camera_id"] = f"CAM-{random.randint(1,8):02d}"
        incidents.insert(0, {**result, "resolved": False, "frame_index": random.randint(0, 300)})
    return result


@app.get("/api/model/info")
def model_info():
    return {
        "architecture": {
            "pose_estimation": "MediaPipe Holistic",
            "sequence_model": "LSTM (128 units, 2 layers) + RNN (64 units)",
            "framework": "TensorFlow/Keras 2.x",
            "input": "33 keypoints × 4 coords × 30 frames",
            "output_classes": len(BEHAVIOR_LABELS),
        },
        "training": {
            "dataset_size": 48200,
            "epochs": 80,
            "batch_size": 32,
            "optimizer": "Adam (lr=0.001)",
            "accuracy": 0.9423,
            "val_accuracy": 0.9187,
            "loss": 0.1832,
        },
        "behaviors": [
            {"label": b, "severity": SEVERITY_MAP[b]} for b in BEHAVIOR_LABELS
        ],
        "patent": "202531015187A",
    }


# ── WebSocket live stream ────────────────────────────────────────────────────

class ConnectionManager:
    def __init__(self):
        self.active: list[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast(self, data: dict):
        dead = []
        for ws in self.active:
            try:
                await ws.send_json(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()


@app.websocket("/ws/stream")
async def websocket_stream(websocket: WebSocket):
    await manager.connect(websocket)
    frame = 0
    try:
        while True:
            frame += 1
            t = frame / 30
            # Simulate 33 MediaPipe Holistic keypoints
            keypoints = []
            for j in range(33):
                phase = j * 0.3 + t
                keypoints.append({
                    "x": round(0.5 + 0.3 * math.sin(phase), 4),
                    "y": round(0.5 + 0.3 * math.cos(phase * 0.7), 4),
                    "z": round(0.01 * math.sin(phase * 1.3), 4),
                    "visibility": round(0.85 + 0.1 * math.sin(phase * 2), 4),
                })

            label = "Normal Activity"
            confidence = round(random.uniform(0.88, 0.97), 3)
            if frame % 150 == 0:
                label = random.choice(BEHAVIOR_LABELS[1:])
                confidence = round(random.uniform(0.74, 0.96), 3)
                new_inc = {
                    "id": str(uuid.uuid4()),
                    "timestamp": datetime.utcnow().isoformat() + "Z",
                    "behavior": label,
                    "severity": SEVERITY_MAP[label],
                    "confidence": confidence,
                    "zone": random.choice(ZONES),
                    "camera_id": f"CAM-{random.randint(1,8):02d}",
                    "resolved": False,
                    "frame_index": frame,
                }
                incidents.insert(0, new_inc)

            lstm_out = [round(random.gauss(0, 0.3), 4) for _ in range(len(BEHAVIOR_LABELS))]
            softmax_sum = sum(math.exp(x) for x in lstm_out)
            probs = [round(math.exp(x) / softmax_sum, 4) for x in lstm_out]

            payload = {
                "type": "frame",
                "frame_index": frame,
                "fps": round(28 + random.uniform(-1, 1), 1),
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "behavior": label,
                "severity": SEVERITY_MAP[label],
                "confidence": confidence,
                "keypoints": keypoints,
                "probabilities": {BEHAVIOR_LABELS[i]: probs[i] for i in range(len(BEHAVIOR_LABELS))},
                "alert": label != "Normal Activity",
            }
            await websocket.send_json(payload)
            await asyncio.sleep(1 / 15)  # ~15fps simulation
    except WebSocketDisconnect:
        manager.disconnect(websocket)
