# Multimodal Document Intelligence, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Ingestion: Upload, email and API intake with file safety checks"]
  N1["OCR and layout: Blocks, tables, reading order and page regions"]
  N2["Schema extraction: Typed fields with confidence and evidence spans"]
  N3["Validation: Arithmetic, date, tax and cross-field rules"]
  N4["Review queue: Approve, correct and feed labels back"]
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

1. Document arrives as image, PDF or text
2. Layout and OCR extract blocks and tables
3. Vision language model maps fields to schema
4. Validation rules check totals, dates and tax
5. Low confidence fields go to human review

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Confident wrong total, arithmetic validation catches it
- Table split across pages, stitch by header match
- New document type, schema confidence drops to review

## Edge cases

- Rotated or low contrast scans
- Multi-page contracts with annexures
- Handwritten corrections over printed text

## Security and governance

PII redaction, tenant isolation, evidence span for every field, retention policy per document class.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Queue pages in parallel, cache OCR, small extractor first and larger vision model only for low confidence pages. Cost tracked per page. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
