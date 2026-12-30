# Realtime Vision Studio

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/realtime-vision-studio/
Lab: https://live-demo-lab.vercel.app

## What it proves

Real computer vision on a real webcam, running entirely in the browser. No simulation and no fake detections. Four MediaPipe models run on-device with WebAssembly and GPU acceleration, CPU fallback when GPU is unavailable. Camera frames, uploaded images and uploaded videos never leave the device. The only downloads are the model files themselves, lazy loaded per mode and cached by the browser after first use.

Modes:

| Mode | Model | Size | Output |
|---|---|---:|---|
| Object detection | EfficientDet-Lite0 float16 | 7.3 MB | Boxes, 80 COCO classes, confidence |
| Face detection | BlazeFace short range float16 | 0.2 MB | Face boxes plus 6 keypoints |
| Hand tracking | Hand Landmarker float16 | 7.8 MB | 21 landmarks per hand, up to 2 hands, gesture from landmark geometry |
| Pose tracking | Pose Landmarker Lite float16 | 5.8 MB | 33 body landmarks, skeleton overlay |

Gestures, open palm, fist, pointing, peace, rock on, thumbs up, are computed honestly from landmark geometry in `app.js`, not from a gesture classifier model. Face mode is detection only, no identity recognition.

Features: Start and Stop Camera with permission handling, camera device selector, mirror toggle, confidence threshold slider, live FPS and inference milliseconds, live detection label list, session summary counts, snapshot download with overlay composited locally, upload image or video fallback running the same models when there is no webcam or permission is denied. If a model download fails, the exact error is shown with a retry button and nothing is drawn.

Honesty label: real on-device model inference. Small models trade accuracy for speed, low light, motion blur, tiny or occluded objects will miss. That tradeoff is the production discussion.

## Workflow

1. Camera, image or video frames captured locally
2. Frame preprocessed to model input tensor by the MediaPipe runtime
3. Model inference on GPU delegate with CPU fallback
4. Postprocess, confidence threshold, boxes, landmarks, gesture geometry
5. Canvas overlay, live labels, FPS, inference ms, session stats

## Run locally

Camera needs HTTPS or localhost. Localhost counts as a secure context, so this works:

```bash
cd live-demo-lab
python3 -m http.server 8000
# open http://localhost:8000/demos/realtime-vision-studio/
# click Start Camera, allow permission
```

Manual test checklist:

1. Object mode, hold up a phone, cup, book or laptop, box and label appear, move it and the box follows.
2. Face mode, face box plus eye, nose, mouth and ear keypoints track your head movement.
3. Hand mode, show open palm, fist, pointing, peace and thumbs up, landmarks and gesture label change.
4. Pose mode, step back for full body, skeleton follows arms and legs.
5. Threshold slider up hides weak detections, down reveals more.
6. Snapshot downloads a PNG with boxes burned in.
7. Deny camera permission once, error explains recovery, then upload an image and a video and confirm the same modes detect on them.
8. Stop Camera releases the device, camera indicator light goes off.

## Code map

- `index.html` page structure, stage, controls, workflow and architecture sections
- `app.js` ES module, MediaPipe lazy loading, camera and file sources, inference loop, canvas overlay, gesture geometry, stats, snapshot
- `data/sample.json` model configuration mirrored in app.js, URLs, sizes and options
- `architecture.md` real pipeline, model details, contracts, failure modes, scaling, production cost pack
- Shared design: `../../assets/styles.css`

## Evaluation

Real metrics are measured live on the visitor device, FPS and inference milliseconds are shown on the page, nothing is pre-baked. Edge cases: low light and motion blur, occlusion, permission denied with upload fallback, GPU delegate unavailable with CPU fallback, model CDN blocked with exact error and retry.

## Scaling and discussion

Edge first, send events not video. Cloud only for hard frames, model updates over the air with rollback.

Discuss: WebGPU versus WASM versus native edge; model size, accuracy and latency tradeoffs; privacy design for workplace vision; tracking identity through occlusion.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/realtime-vision-studio/ (Vercel free Hobby, HTTPS so camera works). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Cloudflare Pages or Netlify, any HTTPS static host works because inference is client side. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for the real browser pipeline, model details, production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
