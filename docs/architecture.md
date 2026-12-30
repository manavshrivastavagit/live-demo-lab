# Overall Architecture

```mermaid
flowchart TD
  subgraph Public[Public Live Demo Lab, free hosting]
    Site[index.html, inline CSS and JS]
    Browser[Visitor browser, synthetic data only]
    Site --> Browser
  end
  subgraph Proof[Real model proof]
    HF[Hugging Face models, datasets, Spaces]
  end
  subgraph Production[Production patterns, per demo docs]
    Voice[Realtime voice, audio-to-audio]
    Copilot[Streaming copilot]
    Semantic[Semantic layer, MCP and A2A]
    Vision[Vision detection plus rules]
    Agents[Multi-agent orchestration]
    Triage[Fine-tuning ladder]
  end
  Browser --> HF
  Site --> Production
```

Principles: live proof over slides, honest labelling of simulation versus real inference, synthetic data in public, governed tools and human gates in production, evaluation before model size, cost and latency budgets per outcome.

Hosting: Vercel free tier for the static site, GitHub Pages as mirror, Hugging Face Spaces for browser-side model inference. No server, no API keys, no visitor data leaves the browser in the public lab.

Scaling discussion starts from the bottleneck in each demo doc, not from generic cloud diagrams.
