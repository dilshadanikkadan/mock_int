# ADR 0003: Inverted index for coverage

## Status

Accepted

## Context

We must track which JD skills/topics were discussed and prioritize follow-ups.

## Decision

Maintain an inverted index (`domain/index.py`) over topic nodes (`domain/topic_tree.py`) updated as transcript evidence arrives; scheduler uses it for next questions.

## Consequences

- Coverage and replanning are testable without LLM calls.
- Skill map updates can be derived from the same structures.