# SentinelAI — Crime Detection System
**Patent Application 202531015187A** · System for Automated Surveillance and Crime Incident Detection Using AI

---

## Stack
| Layer | Technology |
|-------|-----------|
| Backend | FastAPI + Uvicorn + WebSocket |
| Frontend | React 18 + Vite 5 + React Router |
| Charts | Recharts |
| Icons | Lucide React |
| CV/AI (patent) | MediaPipe Holistic, LSTM, RNN, TensorFlow/Keras, OpenCV, NumPy |

---

## Project Structure
```
crime-detection/
├── backend/
│   ├── main.py          # FastAPI app — REST + WebSocket
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── vite.config.js   # Proxy: /api → :8000, /ws → ws://localhost:8000
    ├── package.json
    └── src/
        ├── App.jsx               # Shell layout + routing
        ├── index.css             # Design system (tactical dark theme)
        ├── main.jsx
        ├── utils/api.js          # REST helper
        ├── hooks/useStream.js    # WebSocket hook
        ├── components/
        │   ├── Shared.jsx        # Badges, bars, indicators
        │   └── KeypointCanvas.jsx # MediaPipe skeleton renderer
        └── pages/
            ├── Dashboard.jsx     # Stats + charts + recent incidents
            ├── LiveStream.jsx    # WebSocket stream + keypoints + LSTM probs
            ├── Incidents.jsx     # Full incident log with filters + resolve
            ├── Analyze.jsx       # File upload → inference result
            └── ModelInfo.jsx     # Architecture, training params, radar chart
```

---

## Setup & Run

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Vite proxies `/api/*` and WebSocket `/ws/*` to the FastAPI backend automatically.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | System health + model version |
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/incidents` | Incident log (filter by severity) |
| PATCH | `/api/incidents/{id}/resolve` | Mark incident resolved |
| POST | `/api/analyze/upload` | Upload video/image for inference |
| GET | `/api/model/info` | Architecture + training metadata |
| WS | `/ws/stream` | Live keypoint + classification stream |

---

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Dashboard | `/` | Stats cards, 24h timeline, severity pie, recent incidents |
| Live Stream | `/live` | WebSocket camera feed, MediaPipe skeleton, LSTM class probabilities |
| Incidents | `/incidents` | Filterable table, resolve actions |
| Video Upload | `/analyze` | Drag-drop upload, pipeline diagram, keypoint results |
| Model Info | `/model` | Architecture, training config, radar chart, tech stack |

---

## Patent Reference
> **Application No:** 202531015187A  
> **Title:** System for Automated Surveillance and Crime Incident Detection Using AI  
> **Status:** Published · **Date:** 20/06/2025  
>  
> Built using Python (Jupyter Notebook), MediaPipe Holistic for human pose and gesture tracking,  
> LSTM and RNN models for sequential abnormal pattern detection, TensorFlow/Keras, OpenCV, NumPy.
