# Realtime Vision Studio, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Capture: Camera or canvas scene at target frame rate"]
  N1["Inference: ONNX or WebGPU model in the browser"]
  N2["Tracking: IoU matching and identity persistence"]
  N3["Events: Gesture, zone and count rules with debounce"]
  N4["Telemetry: FPS, latency and dropped frames"]
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
```

## Sequence

```mermaid
sequenceDiagram
  participant U as User
  participant UI as Demo page
  participant S as System
  participant H as Human gate
  U->>UI: Input or action
  UI->>S: Validate and process
  S-->>UI: Result with confidence or trace
  UI->>H: Approval where irreversible
  H-->>UI: Approve or reject
  UI-->>U: Final result and audit entry
```

## Data flow and contracts

1. Frames captured from camera or sample scene
2. Detector or pose model runs on device
3. Tracker keeps identities across frames
4. Gesture and event logic fires actions
5. Metrics stream shows FPS and latency

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Identity switch after occlusion, re-identification features
- Frame drops on weak devices, adaptive resolution
- False gesture triggers, temporal smoothing

## Edge cases

- Low light and motion blur
- Occlusion when objects cross
- Camera permission denied, sample scene fallback

## Security and governance

On-device inference, no frame upload by default, visible recording indicator, consent before camera starts.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Edge first, send events not video. Cloud only for hard frames, model updates over the air with rollback. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
