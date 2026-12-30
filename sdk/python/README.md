# Terrax Python SDK

OpenTelemetry-based observability SDK for AI agents, LLM calls, tools, retrievers, embeddings, and workflows.

Requires Python `>=3.10`.

## Installation

From the `sdk/python` directory:

```bash
pip install -e .
```

With optional dependencies:

```bash
# Development & testing (pytest, pytest-asyncio)
pip install -e ".[dev]"

# Optional pydantic extra
pip install -e ".[pydantic]"
```

## Quick Start

```python
import terrax

terrax.init(
    api_key="your-terrax-api-key",
    service_name="my-agent",
    environment="development",
    capture_input=True,
    capture_output=True,
)

@terrax.observe_agent(name="support-agent")
def run_agent(query: str) -> str:
    docs = retrieve_docs(query)
    return answer_question(query, docs)

@terrax.observe_retriever
def retrieve_docs(query: str) -> list[str]:
    terrax.event("docs.fetched", attributes={"count": 2})
    return ["Doc 1", "Doc 2"]

@terrax.observe_llm(model="gpt-4o", provider="openai")
def answer_question(query: str, docs: list[str]) -> str:
    terrax.set_input([{"role": "user", "content": query}])
    terrax.set_usage(input_tokens=120, output_tokens=45)
    answer = "Here is the answer."
    terrax.set_output([{"role": "assistant", "content": answer}])
    terrax.set_response(response_id="resp_123", model="gpt-4o", finish_reasons=["stop"])
    return answer

try:
    print(run_agent("How does Terrax work?"))
finally:
    terrax.shutdown()
```

Always call `terrax.shutdown()` before short-lived scripts exit so the `BatchSpanProcessor` flushes pending spans.

---

## Configuration & Initialization

Call `terrax.init(...)` once at application startup, or configure via environment variables and let `@observe` / `span()` initialize lazily on first use.

### Options & Environment Variables

| Option | Env Variable | Type | Default | Description |
|---|---|---|---|---|
| `api_key` | `TERRAX_API_KEY` | `str` | *(required)* | Bearer token sent in `Authorization` header |
| `endpoint` | `TERRAX_ENDPOINT` | `str` | `http://localhost:3000/v1/traces` | OTLP/HTTP trace ingestion endpoint |
| `service_name` | `TERRAX_SERVICE_NAME` | `str` | `terrax-python` | Sets OTel `service.name` |
| `service_version` | `TERRAX_SERVICE_VERSION` | `str` | `0.1.0` | Sets OTel `service.version` |
| `environment` | `TERRAX_ENVIRONMENT` | `str` | `development` | Sets OTel `deployment.environment` |
| `capture_input` | `TERRAX_CAPTURE_INPUT` | `bool` | `False` | Capture function arguments by default |
| `capture_output` | `TERRAX_CAPTURE_OUTPUT` | `bool` | `False` | Capture return values by default |
| `redact` | `TERRAX_REDACT` | `list[str]` | `None` | Keys to redact (comma-separated in env var) |
| `max_input_size` | `TERRAX_MAX_INPUT_SIZE` | `int` | `10_000` | Max serialized input length (must be `>= 0`) |
| `max_output_size` | `TERRAX_MAX_OUTPUT_SIZE` | `int` | `10_000` | Max serialized output length (must be `>= 0`) |

Boolean env vars accept `1`, `true`, `yes`, or `on` (case-insensitive).

> If your application (or test suite) already configures an OpenTelemetry `TracerProvider`, Terrax automatically reuses it instead of replacing it.

### Using a `.env` File

```python
from dotenv import load_dotenv
from terrax import init

load_dotenv()
init()  # reads TERRAX_* environment variables
```

### Lower-Level Lifecycle Helpers

- `configure(...)` — sets global `TerraxConfig` without initializing OTel.
- `get_config()` — returns the current `TerraxConfig` (raises `RuntimeError` if not configured).
- `initialize_otel()` — idempotently sets up the OTel `TracerProvider` and OTLP/HTTP exporter.
- `shutdown()` / `shutdown_otel()` — flushes and shuts down the Terrax-managed `TracerProvider`.
- `get_tracer()` — returns the `"terrax"` OTel tracer.
- `current_span()` — returns the currently active OTel span.

---

## Tracing with `@observe`

`@observe` works on both **sync** and **async** functions, either bare or with keyword options:

```python
from terrax import observe, SpanType

@observe
def simple_step(x: int) -> int:
    return x + 1

@observe(
    name="custom_step",
    kind=SpanType.GENERIC,
    capture_input=True,
    capture_output=True,
    redact=["api_key", "password"],
    max_input_size=5000,
    max_output_size=5000,
    input_attribute="terrax.input",
    output_attribute="terrax.output",
    attributes={"team": "search"},
)
async def async_step(query: str, api_key: str) -> dict:
    return {"query": query}
```

Every decorated function automatically records:
- `terrax.sdk.name`, `terrax.sdk.version`
- `terrax.span.type`
- `terrax.function.name`, `terrax.function.module`
- Any exception raised (recorded on the span with `StatusCode.ERROR`, then re-raised)

If no API key is configured, `@observe` safely executes your function without failing.

---

## Semantic Decorators

For AI agent workflows, prefer the semantic decorators. They wrap `@observe` and pre-populate OpenTelemetry GenAI attributes.

| Decorator | Short Alias | `SpanType` | Attributes Set Automatically |
|---|---|---|---|
| `@observe_agent` | `@agent` | `agent` | `gen_ai.operation.name="invoke_agent"`, `gen_ai.agent.name`, optional `gen_ai.agent.version` |
| `@observe_workflow` | `@workflow` | `workflow` | `gen_ai.operation.name="invoke_workflow"`, `gen_ai.workflow.name` |
| `@observe_llm` | `@llm` | `llm` | `gen_ai.operation.name="chat"`, optional `gen_ai.request.model`, `gen_ai.provider.name` |
| `@observe_tool` | `@tool` | `tool` | `gen_ai.operation.name="execute_tool"`, `gen_ai.tool.name`, `gen_ai.tool.type="function"` (captures I/O to `gen_ai.tool.call.arguments` and `gen_ai.tool.call.result`) |
| `@observe_retriever` | `@retriever` | `retriever` | `gen_ai.operation.name="retrieval"` |
| `@observe_embedding` | `@embedding` | `embedding` | `gen_ai.operation.name="embeddings"`, optional `gen_ai.request.model` |

All semantic decorators support `name`, `capture_input`, `capture_output`, `redact`, `max_input_size`, `max_output_size`, and `attributes`.

```python
from terrax import observe_agent, observe_llm, observe_tool, observe_embedding

@observe_agent(agent_name="planner", agent_version="1.0")
def plan(goal: str): ...

@observe_llm(model="gpt-4o-mini", provider="openai", capture_output=True)
def generate(prompt: str): ...

@observe_tool(name="web_search", capture_input=True, capture_output=True)
def search(query: str): ...

@observe_embedding(model="text-embedding-3-small")
def embed(texts: list[str]): ...
```

---

## Manual Spans

Use `span(...)` as a context manager when you don't want to wrap an entire function:

```python
from terrax import span, SpanType

with span("openai.chat", kind=SpanType.LLM, attributes={"env": "prod"}) as s:
    s.set_provider("openai")
    s.set_model("gpt-4o")
    s.set_usage(input_tokens=100, output_tokens=50, reasoning_tokens=10)
    s.set_response(response_id="resp_1", model="gpt-4o", finish_reasons=["stop"])
    s.set_attribute("custom.key", "value")
    s.add_event("token.stream.started", attributes={"chunk": 1})
```

Exceptions raised inside the `with` block are automatically recorded with `StatusCode.ERROR` and propagated.

---

## Events

Attach structured events to the currently active span:

```python
from terrax import event

event(
    "cache.hit",
    attributes={"key": "query:123", "api_key": "secret"},
    redact=["api_key"],
)
```

- Primitive attribute values (`str`, `int`, `float`, `bool`) are passed through natively.
- Complex values (dicts, lists, objects) are safely JSON-serialized.
- No-op when no span is currently recording.

---

## GenAI & Semantic Helpers

These helpers update the currently active span (and safely no-op if no span is recording):

```python
from terrax import (
    set_input,
    set_output,
    set_model,
    set_provider,
    set_operation,
    set_usage,
    set_response,
    set_attribute,
    set_error,
)

set_provider("openai")
set_model("gpt-4o")
set_operation("chat")

set_input([{"role": "user", "content": "Hello"}], redact=["token"], max_size=8000)
set_output([{"role": "assistant", "content": "Hi there!"}])

set_usage(input_tokens=40, output_tokens=12, reasoning_tokens=5)
# Sets gen_ai.usage.total_tokens = 52 when both input_tokens and output_tokens are given.

set_response(response_id="resp_abc", model="gpt-4o", finish_reasons=["stop"])
set_attribute("request.tier", "pro")
set_error("upstream timeout")
```

> Both `terrax.set_usage(...)` and `Span.set_usage(...)` compute and set `gen_ai.usage.total_tokens` when both `input_tokens` and `output_tokens` are provided.

---

## Redaction & Serialization

- **Redaction**: Matching keys are replaced recursively (case-insensitive) inside `dict`, `list`, `tuple`, and `set` values with `"[REDACTED]"`. Works via global `redact` config or per-call `redact=[...]` overrides on `@observe`, semantic decorators, `event()`, `set_input()`, and `set_output()`.
- **Serialization**: Payloads are normalized (circular references become `"<circular_reference>"`), JSON-encoded with `default=str`, and truncated to `max_input_size` / `max_output_size` with `"...<truncated>"` when they exceed the limit. Serialization errors never crash your application.

---

## Nested Spans & Context Propagation

Because Terrax uses OpenTelemetry's active context, calling a decorated function or entering a `span()` block inside another automatically creates a parent-child span hierarchy.

---

## Examples & Tests

Run the included examples in `sdk/python/examples/`:

```bash
python examples/01_basic.py
python examples/12_full_agent.py
```

Run the test suite:

```bash
pytest
```
