# ADR 0002: Small model per call type

## Status

Accepted

## Context

Interview flow uses distinct tasks: plan topics, check answers, explain gaps.

## Decision

Use task-specific prompts (`prompts/*.md`) and prefer small, fast models per call rather than one long-running agent thread.

## Consequences

- Predictable latency and cost on local hardware.
- Orchestration stays explicit in `services/` (easier to test).