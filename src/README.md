# Source layout

Landing page: `index.html` at repo root, hero plus six demo cards.
Demo pages: `demos/voice-trainer.html`, `demos/live-copilot.html`, `demos/semantic-layer.html`, `demos/vision-bom.html`, `demos/agent-hub.html`, `demos/ticket-triage.html`. Each page has the live application first, then workflow, architecture, production proof, edge cases, failure modes, scaling, security and discussion questions.
Shared assets: `assets/styles.css` plus one JavaScript file per demo in `assets/`, so each page loads only its own logic.
Architecture and contracts live in `docs/`, one file per demo.
