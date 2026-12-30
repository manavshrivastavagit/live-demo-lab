# Client discussion guide

1. Pick the demo closest to your problem, open its page, try to break it live.
2. Walk the workflow, then the architecture diagram in that demo folder.
3. Stress edge cases, failure modes and the human review queue.
4. Scale it 10x and 100x, find the first bottleneck and cost driver.
5. Agree evaluation metrics and governance before discussing models.
6. Agree what stays human, what the cost ceiling per outcome is, and what proof would convince your risk team.

Demo folders: `demos/voice-trainer`, `demos/live-copilot`, `demos/semantic-layer`, `demos/vision-bom`, `demos/agent-hub`, `demos/ticket-triage`. Each has README, architecture, code and sample data.

## Production discussion

Use [production-architecture.md](production-architecture.md) for the flagship multi-cloud platform, shared services and small-tier cost summary across all 16 demos. Each demo folder architecture.md carries its own sizing, monthly and yearly cost tiers, security, reliability and 18 interview questions with answer pointers.
