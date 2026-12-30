# Virtual Cloth Try-On

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/virtual-cloth-tryon/
Lab: https://live-demo-lab.vercel.app

## What it proves

Realtime virtual cloth try-on on a real webcam. MediaPipe Pose Landmarker Lite tracks 33 body landmarks on-device, shoulders and hips define the torso quadrilateral, and a garment is mesh warped onto the body every frame as the visitor moves. Five built-in garments are rendered in page with alpha. Visitors can upload their own cloth image, alpha kept when present, otherwise corner colour chroma key background removal with tolerance and feather sliders. Controls for garment scale, vertical offset, opacity, mirror preview and landmark display. Snapshot download composited locally. Photo upload fallback runs the same pose model when there is no webcam.

Honest label: realtime 2D garment overlay using pose landmarks and warping. Not diffusion virtual try-on. No fabric physics, wrinkle synthesis or arm occlusion handling. The production diffusion design is in [architecture.md](architecture.md), including the open-source model comparison: FASHN VTON v1.5, Apache-2.0 commercial, mask-free, about 8 GB VRAM, recommended self-host GPU API for snapshot diffusion try-on, versus IDM-VTON and CatVTON research-only licences. FASHN is now integrated live on this page through the official Hugging Face Space Gradio API. Realtime overlay frames never leave the browser. The FASHN panel sends person and garment images to the Space GPU only after explicit consent and a Generate click.

## Workflow

1. Camera or photo frames captured locally
2. Pose model finds torso landmarks, smoothed across frames
3. Garment background removed, alpha mask ready
4. 8 by 8 triangle mesh warp onto torso quad
5. Overlay, FPS, inference ms, torso confidence, snapshot

## Run locally

Camera needs HTTPS or localhost. Localhost counts as a secure context:

```bash
cd live-demo-lab
python3 -m http.server 8000
# open http://localhost:8000/demos/virtual-cloth-tryon/
# click Start Camera, allow permission, step back so shoulders and hips show
```

Manual test checklist:

1. Start camera, teal tee appears on torso and follows movement, turn and step closer.
2. Switch all five built-in garments, overlay changes instantly.
3. Upload a shirt photo on white background, background keys out, tune tolerance and feather.
4. Upload a transparent PNG garment, alpha kept.
5. Scale, offset and opacity sliders adjust fit live. Mirror toggle flips preview, garment stays aligned.
6. Show pose landmarks, skeleton points appear.
7. Snapshot downloads PNG with garment composited.
8. Deny camera, upload a front facing photo, garment fits, controls redraw instantly.
9. Stop Camera releases the device.

## Code map

- `index.html` page structure, stage, garment and fit controls, workflow and architecture
- `app.js` ES module, pose lazy load, camera and photo sources, built-in garment rendering, chroma key, torso quad, mesh warp, stats, snapshot
- `data/sample.json` model and warp configuration mirrored in app.js
- `architecture.md` real pipeline plus production diffusion VTON design, multi-cloud mapping, costs, interview topics
- Shared design: `../../assets/styles.css`

## Evaluation

FPS, inference milliseconds and torso confidence are measured live on the visitor device. Edge cases: hips out of frame with estimated garment length, side turn compression, arms over torso without occlusion mask, cloth colour close to background, permission denied with photo fallback.

## Scaling and discussion

Realtime overlay on device for mirrors and live shopping, diffusion try-on on GPU for catalogue product pages, garment segmentation once per SKU and cached, fit prediction from pose and purchase history.

Discuss: realtime overlay versus diffusion VTON economics, returns reduction measurement, size recommendation, body data privacy and consent.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/virtual-cloth-tryon/ (Vercel free Hobby, HTTPS so camera works). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Any HTTPS static host works, inference is client side.

## Production architecture and cost pack

See [architecture.md](architecture.md) for diffusion VTON pipeline, segmentation, pose, garment warping, multi-cloud service mapping, resource sizing, monthly and yearly cost estimates, scaling, security and interview discussion topics.


## Real FASHN VTON v1.5 panel, integrated and tested

The page includes a FASHN AI Try-On panel calling the official Space `fashn-ai/fashn-vton-1.5` Gradio API from the browser: file upload to `/gradio_api/upload`, queue join at `/gradio_api/call/try_on`, result streamed from `/gradio_api/call/try_on/{event_id}`. Parameters verified against `/gradio_api/info`: person image, garment image, category tops/bottoms/one-pieces, garment photo type model/flat-lay, sampling steps, guidance scale, seed, segmentation free. Person sources: webcam snapshot, upload, or official sample. Garment sources: upload or official sample. Before and after comparison slider, result download, generation time shown.

Actual inference test from the build environment, 30 Dec 2026: official sample person1.png plus garment1.jpeg, tops, model, 30 steps, guidance 1.5, seed 42, segmentation free true. Result WebP image 576x823 returned in 9.6 seconds end to end. Direct URL file inputs returned a Space error, uploaded file paths are the working route, which is what the page uses.

Privacy: realtime overlay is on-device. FASHN generation sends both images to Hugging Face, consent checkbox required, free ZeroGPU quota applies and queue errors are shown exactly with retry guidance.

Production route: self-host the same Apache-2.0 FASHN weights in Docker with a FastAPI service on one 8 GB class GPU per worker, queue, object storage, quality gate and fallback to realtime overlay. See architecture.md for multi-cloud mapping and monthly and yearly costs.
