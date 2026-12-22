# ADR 0001: Modular monolith

## Status

Accepted

## Context

We need fast iteration, local execution, and clear module boundaries without operational overhead.

## Decision

Single deployable Python package with hexagonal layers (`domain`, `ports`, `services`, `adapters`, `api`). Frontend lives in `web/` with its own build.

## Consequences

- Easy local dev; swap adapters (e.g. fake LLM) without touching domain.
- Scale-out is a future ADR if needed.