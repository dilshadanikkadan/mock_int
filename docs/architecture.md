# Architecture

MockInt is a **modular monolith** with hexagonal boundaries:

```mermaid
flowchart LR
  subgraph api [api]
    REST[REST]
    WS[WebSocket]
  end
  subgraph services [services]
    IL[interview_loop]
    PL[planner]
    CH[checker]
  end
  subgraph domain [domain]
    TT[topic_tree]
    IX[index]
    SC[scheduler]
  end
  subgraph adapters [adapters]
    LLM[ollama_llm]
    STT[faster_whisper_stt]
    TTS[piper_tts]
    DB[sqlite_store]
  end
  REST --> services
  WS --> services
  services --> domain
  services --> ports
  adapters --> ports
```

- **domain**: pure Python, no I/O, no framework imports.
- **ports**: `typing.Protocol` contracts for LLM, STT, TTS, persistence.
- **services**: use cases and the interview state machine.
- **adapters**: Ollama, Faster Whisper, Piper, SQLite.
- **api**: thin FastAPI + WebSocket; maps HTTP/WS to services.

Design choices are recorded under `docs/adr/`.