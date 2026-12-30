# RAG Evaluation Lab, Architecture

Personal Lab demo, synthetic data, browser-local execution. Production pattern below is the discussion architecture.

## Components

```mermaid
flowchart TD
  N0["Ingestion: Parsing, chunking and metadata filters"]
  N1["Index: Vector plus keyword hybrid search"]
  N2["Retrieval: Top-k, rerank and diversity controls"]
  N3["Generation: Grounded answer with citation ids"]
  N4["Evaluation: Faithfulness, precision, recall and latency"]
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

1. Documents chunked with overlap
2. Embeddings and keyword index built
3. Hybrid retrieval ranks candidate chunks
4. Reranker selects evidence
5. Answer generated with citations and scored

Inputs are synthetic sample data from `data/sample.json`, mirrored in `app.js`. Outputs carry confidence, trace or decision fields so a reviewer can audit every result. No network calls, no API keys, no visitor data leaves the browser.

## Failure modes

- Relevant chunk ranked low, hybrid search and rerank
- Citation does not support claim, faithfulness check
- Chunk too small loses context, overlap tuning

## Edge cases

- Question needs two documents combined
- Stale document contradicts new policy
- No answer in corpus, system must refuse

## Security and governance

Access control at chunk level, prompt injection screening on documents, citation audit trail.

## Cost and latency honesty

Public demo cost is zero because logic runs in the browser. Production cost drivers are model calls, retrieval, storage and human review time, tracked per request in the observability pattern. Latency budgets are set per stage with graceful degradation.

## Scaling 10x and 100x

Incremental indexing, metadata partitions, cache frequent queries, evaluate on a golden set before every release. At 100x, partition by tenant, cache aggressively, move hot paths to smaller models or edge inference, and keep human review only where confidence or risk demands it.
