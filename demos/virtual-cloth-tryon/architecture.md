# Virtual Cloth Try-On, Architecture

Personal Lab demo, real on-device inference. The public page runs MediaPipe Pose Landmarker in the visitor browser, tracks torso landmarks from the webcam or an uploaded photo, and mesh warps a garment onto the body in realtime. Honest scope: 2D pose-driven overlay, not diffusion virtual try-on. The production pack below designs the diffusion system a retailer would deploy.

## Real pipeline in this demo

```mermaid
flowchart LR
  CAM["Webcam or uploaded photo"] --> POSE["Pose Landmarker Lite, GPU delegate, CPU fallback"]
  POSE --> TORSO["Torso quad, shoulders 11 12, hips 23 24, smoothed"]
  GARMENT["Built-in garment or uploaded cloth, alpha or chroma key"] --> WARP["8 by 8 triangle mesh warp"]
  TORSO --> WARP
  WARP --> OVERLAY["Canvas overlay, FPS, inference ms, confidence"]
```

## Components and contracts

| Component | Implementation | Contract |
|---|---|---|
| Capture | getUserMedia 1280x720 ideal, or photo file | Frames stay in browser, camera only on click, stop releases tracks |
| Pose | MediaPipe Pose Landmarker Lite float16, 5.8 MB, tasks-vision 0.10.14 | 33 normalized landmarks with visibility, VIDEO mode camera, IMAGE mode photo |
| Torso quad | Shoulders and hips, exponential smoothing alpha 0.55, hip estimation when out of frame | Bilinear grid point function, scale and offset controls |
| Garment prep | Five garments rendered on canvas with alpha, upload alpha kept or corner chroma key, tolerance and feather | RGBA garment canvas, max 800 px side for uploads |
| Warp | 8 by 8 grid, two affine triangles per cell, clip per triangle | Garment follows rotation, scale and torso shape per frame |
| Telemetry | Local only | FPS, inference ms, torso confidence, snapshot PNG download |

Failure modes: model CDN blocked shows exact error with retry and draws nothing. GPU delegate failure falls back to CPU. Permission denied routes to photo upload. Arms crossing the torso draw under the garment because there is no occlusion segmentation in the realtime path. Landmark jitter is smoothed, side turns compress the quad honestly.

## Production diffusion VTON design

Photorealistic try-on for catalogue pages is a different system. Reference pipeline in the IDM-VTON family:

```mermaid
flowchart LR
  PERSON["Person photo"] --> SEG["Human parsing and segmentation, SCHP or SAM"]
  PERSON --> POSE2["Pose estimation, DensePose or OpenPose"]
  GARMENT2["Garment image per SKU"] --> GSEG["Garment segmentation and caption, cached per SKU"]
  SEG --> AGNOSTIC["Cloth-agnostic person representation, mask out original garment"]
  POSE2 --> AGNOSTIC
  AGNOSTIC --> DIFF["Diffusion model, IDM-VTON style, garment conditioned UNet"]
  GSEG --> DIFF
  DIFF --> QC["Quality gate, garment fidelity, identity, artifacts"]
  QC --> CDN["Result image CDN, signed URL, TTL"]
```

Stages: person parsing and pose, garment segmentation once per SKU at catalogue ingest, cloth-agnostic masking, diffusion generation, FASHN VTON v1.5 self-hosted as the recommended open model, garment features injected through cross-attention and a garment encoder, super-resolution where needed, automated quality scoring with retry or fallback to realtime overlay. Latency target 5 to 20 seconds async for product pages, realtime overlay stays the in-store mirror and live shopping path. Two products, one garment catalogue service feeding both.

## Open-source VTON model comparison, research update

Best open-source alternative in the AnyWear family today is FASHN VTON v1.5. It is integrated live in this demo page through the official Hugging Face Space Gradio API, tested with a real sample generation returning a 576x823 result in 9.6 seconds. The production route is two tiers: realtime pose overlay in the browser for mirrors and live shopping, plus snapshot diffusion try-on through a self-hosted FASHN VTON GPU API for product pages.

| Model | Licence | VRAM | Strengths | Production use |
|---|---|---:|---|---|
| FASHN VTON v1.5 | Apache-2.0, commercial use allowed | About 8 GB | Mask-free, no human parsing mask needed, tops, bottoms and one-pieces | Recommended self-host GPU API, snapshot diffusion tier |
| IDM-VTON | CC BY-NC-SA, research only | 16 GB class | Strong texture detail and garment fidelity | Research benchmark only, licence blocks commercial deployment |
| CatVTON | Non-commercial, code removed from public repo | About 8 GB | Fast, lightweight, mask-free variants | Not deployable commercially, availability risk |
| OOTDiffusion | Research terms | 12 GB class | Early open diffusion try-on, outfit combinations | Superseded, quality and speed behind FASHN |
| Leffa | MIT code, data terms need checking | 12 GB class | Flow-based, good structure preservation | Candidate only after dataset and weights terms are verified |
| CatV2TON, MagicTryOn | Non-commercial | Video GPU class | Video virtual try-on, temporal consistency | Research watchlist for video shopping, not commercial |

Licence check is part of model selection, not an afterthought: weights, code and training data terms all need review before commercial use. FASHN VTON v1.5 Apache-2.0 with about 8 GB VRAM fits a single L4 or A10G class GPU per worker, which keeps the small and medium tier costs in the table above realistic. AnyWear style closed APIs remain the buy option when volume is low or time to market dominates.

## Multi-cloud service mapping

| Component | AWS | Azure | GCP | Design note |
|---|---|---|---|---|
| CDN and WAF | CloudFront, WAF | Front Door, WAF | Cloud CDN, Cloud Armor | Garment and result images, signed URLs |
| API gateway and auth | API Gateway, Cognito | API Management, Entra ID | API Gateway, Identity Platform | Shopper session, quotas, abuse limits |
| Realtime overlay | Static hosting, on-device pose | Static Web Apps | Firebase Hosting | Zero inference cost, this demo pattern |
| Diffusion inference | SageMaker GPU endpoints, EKS GPU | Azure ML GPU, AKS GPU | Vertex AI GPU, GKE GPU | Queue based, batch where latency allows, spot capacity |
| Queue | SQS | Service Bus | Pub/Sub | Async try-on jobs, dead-letter, idempotency keys |
| Catalogue and results | S3, DynamoDB | Blob, Cosmos DB | Cloud Storage, Firestore | Garment assets versioned per SKU, result TTL |
| Cache | ElastiCache | Azure Cache for Redis | Memorystore | Same person plus garment result reuse with consent |
| Secrets | Secrets Manager, KMS | Key Vault | Secret Manager, KMS | Envelope encryption for body images |
| Observability | CloudWatch, X-Ray | Azure Monitor | Cloud Monitoring, Trace | GPU utilisation, queue depth, quality scores |

## Resource sizing and cost estimation

Planning estimates in USD, not vendor quotes. Diffusion try-on cost driver is GPU seconds per generation. Assume 12 GPU-seconds per result on an A10G or L4 class GPU at roughly 1.00 to 1.50 USD per GPU-hour on demand, so about 0.004 to 0.006 USD compute per try-on before overhead, retries and quality gates. Realistic all-in unit cost 0.01 to 0.03 USD per completed try-on at steady utilisation, higher at low utilisation.

| Tier | Volume | Architecture | Monthly | Yearly |
|---|---|---|---:|---:|
| Small | 10k try-ons/month, realtime overlay unlimited on-device | Static overlay, 1 shared GPU endpoint scaled to zero where supported, queue, object storage | $350 to $700 | $4,200 to $8,400 |
| Medium | 200k try-ons/month | 2 to 4 GPU workers autoscaled on queue depth, garment segmentation cache, CDN results | $2,500 to $5,000 | $30,000 to $60,000 |
| Large | 2M try-ons/month, multi-region | GPU fleet with spot plus on-demand floor, regional queues, quality gate service, fit prediction | $18,000 to $35,000 | $216,000 to $420,000 |

Realtime overlay marginal cost stays near zero at every tier because pose inference runs on the shopper device. Human review is excluded, sample-based quality review recommended. Validate with current GPU pricing, utilisation and generation time before committing budget.

## Scaling, reliability, security

Scaling: garment preprocessing cached per SKU removes repeat segmentation. Result cache keyed by person image hash, garment SKU and size with explicit consent and short TTL. Queue backpressure with honest wait estimates, degrade to realtime overlay when GPU queue is saturated. Multi-region only for data residency or latency, GPU capacity is the constraint to plan.

Reliability: SLO on completed try-on within target latency, idempotent job ids, retry with different seed on quality gate failure, fallback overlay always available. DR is catalogue and garment assets replicated, results are regenerable and short lived.

Security and governance: body images are sensitive personal data. Consent before capture, purpose limitation, encryption in transit and at rest, short retention with automatic deletion, no training on shopper images without explicit opt-in, regional residency for GDPR, UAE PDPL and India DPDP, audit logs without image content, abuse and deepfake misuse controls on generation endpoints.

Observability: queue depth, GPU utilisation, generation latency p50 and p95, quality gate pass rate, garment fidelity score, conversion and returns impact by cohort, cost per completed try-on.

## Interview discussion topics

1. Realtime overlay versus diffusion VTON, where each wins on latency, cost and realism, answer pointer: mirrors and live versus catalogue conversion.
2. How IDM-VTON conditions diffusion on garment features, answer pointer: garment encoder plus cross-attention, cloth-agnostic masking.
3. Segmentation failures, hair, arms, loose clothing, answer pointer: parsing model choice, mask refinement, quality gate.
4. Fit and size prediction from pose, answer pointer: landmark ratios, calibration object, purchase and returns feedback loop.
5. Unit economics per try-on and returns reduction needed to break even, answer pointer: GPU seconds, utilisation, cache hit rate.
6. Latency budget and async UX design, answer pointer: queue position, progressive preview with overlay first.
7. Body data privacy, consent, retention, residency, answer pointer: on-device first, TTL, no training without opt-in.
8. Garment catalogue onboarding at 100k SKUs, answer pointer: ingest pipeline, segmentation cache, quality scoring per SKU.
9. Occlusion and pose extremes, answer pointer: DensePose, arm masking, fallback messaging.
10. Model evaluation, FID, garment fidelity, human preference, conversion A/B, answer pointer: offline plus online gates.
11. GPU capacity planning, spot versus on-demand, answer pointer: queue autoscaling, utilisation floor.
12. Abuse prevention on generation endpoints, answer pointer: auth, quotas, content policy, watermarking.
13. Accessibility and body diversity in training data, answer pointer: dataset audit, per-cohort quality metrics.
14. Edge deployment to smart mirrors, answer pointer: this demo pattern, model updates with rollback.
15. Build versus buy, VTON APIs versus own GPU fleet, answer pointer: volume threshold, data control, latency.
16. Failure communication when try-on looks wrong, answer pointer: confidence display, size disclaimer, easy exit to size chart.
17. Caching ethics, same shopper same garment, answer pointer: consent, hash keys, deletion on request.
18. Measuring success, conversion, returns, basket size, answer pointer: randomised holdout, cohort analysis.


## Integrated FASHN API contract, as built

Browser calls the official Space directly, CORS verified for the live demo origin. Upload person and garment to `POST /gradio_api/upload`, join `POST /gradio_api/call/try_on` with FileData paths plus category, garment photo type, timesteps, guidance, seed and segmentation_free, then stream `GET /gradio_api/call/try_on/{event_id}` server-sent events until complete or error. Timeout 5 minutes, queue and quota errors surfaced to the visitor, consent gate before any image leaves the device. This free Space tier is for demonstration, production replaces the Space with self-hosted FASHN weights, Docker and FastAPI on GPU workers, signed upload URLs, job queue, result storage with retention policy, abuse limits and quality scoring.
