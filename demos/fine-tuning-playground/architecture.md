# Fine-Tuning Playground, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Data pipeline: Cleaning, formatting and split hygiene"]
  N1["Trainer: LoRA or QLoRA with gradient checkpointing"]
  N2["Evaluator: Held-out set, before and after scores"]
  N3["Registry: Adapter versions and model cards"]
  N4["Export: Merge, quantize, GGUF and ONNX targets"]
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

1. Dataset examples curated and deduplicated
2. Base model and adapter config chosen
3. Memory estimated before training starts
4. Training runs with loss and eval checkpoints
5. Adapter merged or exported to GGUF and ONNX

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Out of memory mid-run, estimate first
- Loss falls but quality drops, eval checkpoints
- Format mismatch at inference, template tests

## Edge cases

- Dataset leaks into eval set
- Catastrophic forgetting of general skills
- Rank too high overfits small data

## Security and governance

Licence check on base model and data, PII scrubbing, model card with limitations.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Start small, scale data quality before parameters, spot GPUs with checkpoints, cost per run tracked. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
