# Realtime Vision Studio

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/realtime-vision-studio/
Lab: https://live-demo-lab.vercel.app

## What it proves

Object tracking, pose and gesture modes with FPS and latency meter, on-device privacy. Run the animated sample scene or enable your webcam. Switch between object tracking, pose skeleton and gesture modes and watch frame rate and latency update live. Camera frames stay on your device.

Honesty label: Browser canvas, camera optional. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Frames captured from camera or sample scene
2. Detector or pose model runs on device
3. Tracker keeps identities across frames
4. Gesture and event logic fires actions
5. Metrics stream shows FPS and latency

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/realtime-vision-studio/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Low light and motion blur; Occlusion when objects cross; Camera permission denied, sample scene fallback.

## Scaling and discussion

Edge first, send events not video. Cloud only for hard frames, model updates over the air with rollback.

Discuss: WebGPU versus WASM versus native edge; Tracking identity through occlusion; Privacy design for workplace vision.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/realtime-vision-studio/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Hugging Face static Space or Cloudflare Pages, on-device inference. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
