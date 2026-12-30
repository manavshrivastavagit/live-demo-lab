# RAG Evaluation Lab

Personal Lab demo by Manav Shrivastava, built personally to explore the latest AI technology hands-on. Distinct from the nine production enterprise solutions.

Live: https://live-demo-lab.vercel.app/demos/rag-evaluation-lab/
Lab: https://live-demo-lab.vercel.app

## What it proves

Chunking, retrieval ranking, cited answers, faithfulness and context precision scores. Ask a question over a sample corpus. Change chunk size and top-k, inspect ranked chunks, read a cited answer, and see faithfulness and context precision move as retrieval quality changes.

Honesty label: Real local retrieval scoring. Synthetic data only, runs in the browser, nothing typed or uploaded leaves the page.

## Workflow

1. Documents chunked with overlap
2. Embeddings and keyword index built
3. Hybrid retrieval ranks candidate chunks
4. Reranker selects evidence
5. Answer generated with citations and scored

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/demos/rag-evaluation-lab/
```

## Code map

- `index.html` page structure, workflow and architecture sections
- `app.js` interactive logic, commented sections
- `data/sample.json` sample data mirrored in app.js for zero-build reliability
- `architecture.md` component and sequence diagrams, contracts, failure modes, scaling
- Shared design: `../../assets/styles.css`

## Evaluation

Try the happy path, then the failure examples built into the page. Edge cases: Question needs two documents combined; Stale document contradicts new policy; No answer in corpus, system must refuse.

## Scaling and discussion

Incremental indexing, metadata partitions, cache frequent queries, evaluate on a golden set before every release.

Discuss: Chunk size tradeoffs with real numbers; Hybrid search versus vector only; Building a golden evaluation set.

## Hosting

Primary live: https://live-demo-lab.vercel.app/demos/rag-evaluation-lab/ (Vercel free Hobby). Mirror: GitHub Pages and Hugging Face static Space where verified in root README hosting matrix. Best alternative: Streamlit Community Cloud wrapper in streamlit/, Neon or Supabase pgvector for corpus. Configs in repo root: netlify.toml, firebase.json, render.yaml, wrangler.toml, railway.json, deno.json.

## Production architecture and cost pack

See [architecture.md](architecture.md) for production reference architecture, AWS, Azure and GCP service mapping, deployment topology, resource sizing, monthly and yearly cost estimates by tier, scaling, security, observability and 18 interview discussion topics with answer pointers. Flagship platform view: [docs/production-architecture.md](../../docs/production-architecture.md).
