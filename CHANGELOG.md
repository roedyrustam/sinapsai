# Changelog

## [4.1.0] - 2026-12-08
### Added
- **Atomic Distributed RPM Enforcement (`VirtualKeyManager`)**: Added `StateStorage.increment()` per-minute bucket tracking when `storage` is configured, preventing race conditions across concurrent Edge/Node workers, plus fixed `recordSpend()` so post-response token accounting no longer double-counts RPM.
- **Realtime Auto-Reconnect, Heartbeat & Binary Frame Decoding (`RealtimeClient`)**: Added `autoReconnect`, `maxReconnectAttempts`, `reconnectDelayMs`, `heartbeatIntervalMs`, `onReconnecting`, `onReconnected`, and Web Standards `TextDecoder`/`Blob` decoding for binary UTF-8 WebSocket frames.
- **MCP `2025-06-18` Resource Templates & Subscriptions (`McpToolBridge`)**: Added `registerResourceTemplate()`, `listResourceTemplates()`, `resources/templates/list`, URI template parameter matching in `resources/read`, `resources/subscribe`, `resources/unsubscribe`, `onResourceUpdated()`, and `notifyResourceUpdated()`.
- **Streaming Partial Structured Outputs (`client.chat.completions.streamStructured<T>()`, `tryParsePartialJson`)**: Incremental partial JSON parsing during SSE streaming with final schema validation on stream completion.
- **Subpath Edge Certification & Documentation Sync**: Added modular subpath barrel verification in `EdgeRuntime.test.ts` and synchronized `examples/README.md`, `llms.txt`, `llms-full.txt`, `README.md`, `README.id.md`, and `TECH_DEBT_REPORT.md` (698/698 tests passing across 68 suites).

## [4.0.0] - 2026-11-25
### Added
- **Edge-Pure Architecture & Modular Subpath Exports (`sinapsai/providers`, `sinapsai/mcp`, `sinapsai/rag`, `sinapsai/swarm`)**:
  - Replaced top-level `node:http` import in `DashboardServer` with lazy dynamic `await import('node:http')` inside `start()`, guaranteeing 100% pure Web Standards across root `sinapsai` imports on strict Edge bundlers.
  - Enabled ESM code-splitting (`splitting: true` in `tsup.config.ts`) and added tree-shakeable subpath entry points (`./providers`, `./mcp`, `./rag`, `./swarm`) with full CJS/ESM/TypeScript `typesVersions` support.
- **Distributed `StateStorage` Sync & In-Process `virtualKey` Enforcement (`VirtualKeyManager` & `SinapsClient`)**:
  - Connected `VirtualKeyManager` to `StateStorage` (`RedisStorage`, `CloudflareKVStorage`, `D1Storage`, `InMemoryStorage`) for multi-worker key hydration, spend tracking, rotation, and revocation.
  - Wired `request.virtualKey` directly into `SinapsClient.chat.completions.create()` (streaming & non-streaming) and `SinapsClient.embeddings.create()` with automatic post-response USD cost attribution.
- **Full MCP `2025-06-18` Protocol Suite (`McpBridge.ts`)**:
  - Added `resources/list`, `resources/read`, `prompts/list`, `prompts/get`, and `elicitation/create` (`registerResource`, `registerPrompt`, `setElicitationHandler`) with dynamic capability negotiation in `initialize`.
  - Auto-registered live built-in MCP resources `sinaps://models/frontier` and `sinaps://knowledge-graph/stats` on `SinapsClient`.
- **Self-Healing Typed Structured Outputs (`client.chat.completions.createStructured<T>()`)**:
  - Combines `jsonSchema()`, `extractJsonFromText()`, and `validateSchema()` with automatic targeted self-correction retry loops when an upstream LLM emits invalid or schema-drifted JSON.
- **Realtime Voice Auto-Tool-Calling, Qwen-Omni Live & Control Plane Dashboard 3.0**:
  - Added `'qwen'` (`qwen3-omni-flash-realtime` DashScope WebSocket) and hands-free bidirectional `McpToolBridge` auto-tool-calling (`mcpBridge`, `onToolCall`) on `RealtimeClient` across OpenAI Realtime, Qwen-Omni, and Gemini Live.
  - Upgraded `DashboardServer` 3.0 with `/api/keys`, `/api/keys/:id/revoke`, `/api/cache`, and live Multi-Tenant Virtual Keys & Clustered Cache panels.
  - Added Example 53 (`examples/53-v4-structured-mcp-resources-and-subpaths.ts`) and bumped `SINAPSAI_VERSION` to `4.0.0`.

## [3.9.0] - 2026-11-22
### Added
- **End-to-End Multi-Tenant Virtual Key Gateway Loop (`src/cli/server.ts`, `VirtualKeyError`)**:
  - **Virtual Key Admin REST API**: Added `GET /v1/keys`, `POST /v1/keys`, `POST /v1/keys/:id/revoke`, and `POST /v1/keys/:id/rotate` on `createGatewayServer` (master `apiKey` protected).
  - **Live Model ACL Enforcement & Post-Response Spend Attribution**: `/v1/chat/completions`, `/v1/responses`, and `/v1/embeddings` now validate per-key Model ACLs (`403`) before dispatch and automatically attribute post-response USD cost (via `FrontierModelRegistry.estimateCost`) and token consumption back to `client.virtualKeys.recordSpend()`.
  - Added typed `VirtualKeyError` and optional `virtualKey` field on `UnifiedApiRequest`.
  - Bumped `SINAPSAI_VERSION` to `3.9.0`.

## [3.8.0] - 2026-11-22
### Added
- **In-Process Multi-Tenant Virtual API Key Manager (`VirtualKeyManager`, `client.virtualKeys`, `src/core/VirtualKeyManager.ts`)**:
  - Cryptographically secure virtual key generation (`sk-sinaps-...`) via native Web Crypto (`crypto.getRandomValues`) with SHA-256 hashing (`crypto.subtle.digest`) so plaintext secrets are never stored in memory.
  - Per-tenant / per-key **Model ACLs** (`allowedModels` with wildcard prefix support), **Provider ACLs** (`allowedProviders`), **FinOps USD Budget Caps** (`maxBudgetUsd` / `recordSpend`), **Sliding-Window 60s RPM & TPM Rate Limits** (`maxRpm`, `maxTpm`), **TTL Expiration** (`expiresAt`), **Zero-Downtime Key Rotation** (`rotateKey`), and **Instant Revocation** (`revokeKey`).
  - Native HTTP Gateway integration in `createGatewayServer` (`src/cli/server.ts`, `enforceVirtualKeys`) returning standard `401` / `402` / `403` / `429` JSON error payloads.
  - Added Example 52 (`examples/52-multi-tenant-virtual-keys.ts`) and bumped `SINAPSAI_VERSION` to `3.8.0`.

## [3.7.0] - 2026-11-22
### Added
- **15 Unified Native Providers — Alibaba Qwen, Moonshot AI (Kimi K2) & Zhipu AI (GLM-4.5)**:
  - **Alibaba Qwen (`QwenProvider`, `src/providers/QwenProvider.ts`)**: Native DashScope OpenAI-compatible provider with Qwen 3 Hybrid Thinking (`enable_thinking`, `thinking_budget`), DashScope built-in Web Search (`enable_search`), QwQ deep reasoning (`reasoning_content`), `text-embedding-v3`/`v2` embeddings with custom dimensions, multimodal Qwen-VL (`qwen-vl-max`, `qwen3-vl-plus`), `developer` role normalization, and `VisionOptimizer` dynamic `28×28` patch token estimation.
  - **Moonshot AI (`MoonshotProvider`, `src/providers/MoonshotProvider.ts`)**: Native Kimi K2 & Kimi K2 Thinking (`kimi-k2-thinking`, `kimi-k2-0905-preview`, `kimi-k2-turbo-preview`, `moonshot-v1-128k`) provider with `reasoning_content` streaming/non-streaming extraction, built-in `$web_search` tool injection (`webSearch: true`), `cached_tokens` tracking, and `developer` role normalization.
  - **Zhipu AI (`ZhipuProvider`, `src/providers/ZhipuProvider.ts`)**: Native GLM-4.5 / GLM-Z1 (`glm-4.5`, `glm-4.5-air`, `glm-4.5-flash`, `glm-4.5v`, `glm-z1-air`) provider with Hybrid Thinking (`thinking: { type: 'enabled' | 'disabled' }`), native `web_search` tool injection, multimodal vision, and `embedding-3` / `embedding-2` dense embeddings with custom dimensions.
- **Control Plane, Cascade Presets & CLI Auto-Discovery**:
  - Expanded `FrontierModelRegistry` (`FRONTIER_MODELS` & `FRONTIER_AVAILABILITY_FALLBACKS`) with Qwen 3, QwQ, Kimi K2, and GLM-4.5 catalogs.
  - Added `'qwen'`, `'kimi'`, and `'glm'` presets to `FRONTIER_CASCADE_PRESETS` in `LlmOptimizer`.
  - Added CLI auto-registration for `QWEN_API_KEY` / `DASHSCOPE_API_KEY`, `MOONSHOT_API_KEY` / `KIMI_API_KEY`, and `ZHIPU_API_KEY` / `GLM_API_KEY`.
  - Added Examples 50 (`examples/50-qwen-provider-and-reasoning.ts`) and 51 (`examples/51-moonshot-kimi-and-zhipu-glm.ts`), and bumped `SINAPSAI_VERSION` to `3.7.0`.

## [3.6.0] - 2026-11-21
### Added
- **Unified Late-2026 Frontier Model Registry (`FrontierModelRegistry`, `FRONTIER_MODELS`, `FRONTIER_AVAILABILITY_FALLBACKS`, `src/core/FrontierModelRegistry.ts`)**:
  - Canonical 4-tier late-2026 model catalog (`high-fast`, `fast`, `medium`, `high`) covering Google Gemini 4 (`gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-4-argon`, `gemini-4-pro`, `gemini-3.8-flash`, `gemini-3.1-pro`, `gemini-3.1-flash-live-preview`, `gemini-3.8-live`), Anthropic Claude (`claude-sonnet-5-5`, `claude-opus-5-5`, `claude-fable-5-1`, `claude-opus-4-7`, `claude-sonnet-4-6`, `claude-opus-4-6`, `claude-haiku-4-5`), OpenAI (`gpt-5.6-sol-medium`, `gpt-5.5`, `gpt-5.4`, `gpt-5-mini`, `gpt-5-nano`, `o3`, `o4-mini`, `gpt-realtime`), xAI (`grok-4-7-high-fast`, `grok-4.7`, `grok-4-6-high-fast`, `grok-4.3`, `grok-4-mini`), DeepSeek (`deepseek-v4-pro`, `deepseek-v4.1-flash`, `deepseek-v3.2`, `deepseek-reasoner`), Mistral (`mistral-large-4`, `mistral-small-4`, `magistral-medium-latest`), Cohere (`command-a-03-2025`, `command-a-reasoning-08-2025`, `command-a-vision-07-2025`), Groq Llama 4 / Qwen 3.8, `composer-2.5-fast`, and `muse-wonder-high`.
  - Built-in pricing, cached prompt token discount calculation, capability flags, and Availability Fallback Invariant resolution (`Router.getCandidateModels`).
- **Frontier Provider Protocol Upgrades**:
  - **OpenAI (`OpenAiProvider`)**: Full OpenAI Responses API (`POST /v1/responses` non-streaming & SSE streaming), `max_completion_tokens` & temperature rules for GPT-5+/reasoning models, `developer` role (`useDeveloperRole`), extended `reasoningEffort` (`none | minimal | low | medium | high | xhigh | max`), `verbosity`, `serviceTier`, `reasoningTokens` extraction, and `dimensions` in `generateEmbedding`.
  - **Anthropic (`AnthropicProvider`)**: Adaptive Thinking (`thinking: { type: 'adaptive' }` + `output_config.effort`) for Claude 4.6/4.7/5.x, native constrained JSON Schema (`output_config.format`), 1-hour extended prompt cache TTL (`promptCacheTtl: '1h'` + `extended-cache-ttl-2025-04-11`), 1M-context beta header (`context-1m-2025-08-07`), `developer` role folding, Availability Fallbacks, and `cacheWriteTokens`.
  - **Google Gemini (`GeminiProvider`)**: `thinkingLevel`, `includeThoughts`, `developer` role mapping, `webSearch` alias, round-trip `thoughtSignature` preservation on function calls & tool calls (non-streaming & SSE streaming), and `thoughtsTokenCount` extraction into `usage.reasoningTokens`.
  - **xAI, DeepSeek, Mistral, Cohere, Groq, AWS Bedrock, Azure OpenAI**: Added `XAI_MODELS`, `DEEPSEEK_MODELS`, `MISTRAL_MODELS`, expanded `COHERE_MODELS`, Llama 4 Maverick/Scout in `GROQ_MODELS`, expanded `BEDROCK_MODELS` + `cachePoint` + Converse adaptive/extended thinking + `reasoningContent`, Azure `apiMode: 'v1'` (`/openai/v1/*`) + GPT-5 `max_completion_tokens`, xAI Live Search (`search_parameters`), Mistral `prompt_mode: 'reasoning'`, Cohere `thinking`, and `reasoningTokens` across providers.
  - **Alibaba Qwen (`QwenProvider`, `src/providers/QwenProvider.ts`)**: Native DashScope OpenAI-compatible provider with deep reasoning (`qwq-plus`, `qwq-32b`, `qwen3-max` emitting `reasoning_content`), high-performance embeddings (`text-embedding-v3` with optional dimensions), multimodal vision (`qwen-vl-max`, `qwen2.5-vl-*`), rate limiting header parsing, and `QWEN_MODELS` taxonomy with availability fallbacks. Auto-instantiated in CLI when `QWEN_API_KEY` or `DASHSCOPE_API_KEY` is detected. Example 50 added (`examples/50-qwen-provider-and-reasoning.ts`).
- **Multimodal Realtime, MCP `2025-06-18`, Vercel AI SDK v5/v6 & Gateway Upgrades**:
  - **Gemini Live & OpenAI Realtime GA (`RealtimeClient`)**: Full `BidiGenerateContent` `v1beta` protocol (`gemini-3.1-flash-live-preview` setup, `clientContent`, `realtimeInput`, `sendVideoFrame`, `serverContent` delta/thinking/transcription/interruption/turn-complete events) plus OpenAI `gpt-realtime` GA event names (`response.output_text.delta`, `response.output_audio.delta`, `response.output_audio_transcript.delta`).
  - **MCP `2025-06-18` & Streamable HTTP (`McpBridge`, `McpClientConnector`)**: Protocol negotiation for `'2025-06-18'`, `sampling/createMessage` server-initiated sampling RPC + default handler in `SinapsClient`, and `streamable-http` transport with `MCP-Protocol-Version`, `Mcp-Session-Id`, `notifications/initialized`, and SSE responses.
  - **Vercel AI SDK v5 (`LanguageModelV2`) & v6 (`LanguageModelV3`)**: Native `SinapsLanguageModelV2` (`'v2'`) and `SinapsLanguageModelV3` (`'v3'`), `createSinapsAIV2`, `createSinapsAIV3`, and `peerDependencies.ai` supporting `>=3.0.0 || >=4.0.0 || >=5.0.0 || >=6.0.0`.
  - **Core, Telemetry, CLI Gateway & Version Synchronization**: Added `SINAPSAI_VERSION` (`src/version.ts`), `FRONTIER_CASCADE_PRESETS` & `recommendedReasoningEffort` (`LlmOptimizer`), OTel GenAI 1.30+ usage span attributes & `reasoning` metrics export, `AutonomousDriftHealer` frontier parameter diagnostics, `VisionOptimizer.estimateVideoTokens` & Grok tiles, `GET /v1/models` registry listing + `POST /v1/responses` + `POST /mcp` on `cli/server.ts`, `sinaps_models` on `cli/mcpServer.ts`, Example 49 (`examples/49-frontier-llm-2026-control-plane.ts`), and 661/661 tests passing across 64 suites with 0 Biome errors/warnings across 140 files and clean ESM/CJS/declaration build.

## [3.5.0] - 2026-11-15
### Added
- **Multimodal Vision Token Optimizer (`VisionOptimizer`)**: Zero-dependency binary/base64 image header analyzer (PNG, JPEG, GIF, WebP), provider-specific token & FinOps cost estimator (OpenAI tiles, Anthropic megapixel ratio, Gemini fixed tiles), and automatic `high` -> `low` detail downsampling supporting both `image_url` and `imageUrl`.
- **Speculative Stream Verification (`SpeculativeStreamVerifier` & `client.createSpeculativeStream()`)**: Couples ultra-fast streaming draft generation (`Provider.generateContent` or custom `SpeculativeProviderLike` `executeStream`/`execute` adapter) with non-blocking asynchronous background claim verification via `onCorrection`.
- **Dynamic Agent Persona Governance (`AgentPersonaRegistry` + `AgentSwarm`)**: Wired ephemeral skill TTL pruning (`consumeTurn`), behavioral drift detection (`detectDrift`), `onPersonaDrift` callbacks, `prunedEphemeralSkills`, and `personaDrift` tracking into `AgentSwarm.run()` and `AgentSwarm.runStream()`.
- **Unified Hot-Path Pipeline (`SinapsClient.chat.completions.create`)**:
  - Automatic `CognitiveBrain` Tri-Memory retrieval & injection via `useBrain` request option.
  - Integrated `ClusteredSemanticCache` hot-path short-circuiting (`clusteredCache` / `useClusteredCache`) with `onSemanticCacheHit` hook dispatch and `sinapsai.cache.*` span attributes.
  - Automatic `GenAiSpan` telemetry ring buffer (`getRecordedSpans()`, `clearRecordedSpans()`) with zero-argument support on `toOtelTraces()` and `exportOtelTraces()`.
- **Validation & Examples**: Added Example 48 (`examples/48-vision-optimizer-speculative-stream-and-personas.ts`); 630/630 tests passing across 63 suites, 100% Biome clean, and strict TypeScript passing across `src/` and `examples/`.

## [3.4.0] - 2026-11-11
### Added
- **In-Process Clustered Semantic Cache (`ClusteredSemanticCache`, `client.clusteredCache`, `src/core/ClusteredSemanticCache.ts`)**:
  - Spherical K-means centroid index reducing semantic cache lookup from $O(N)$ linear scans to $O(K + N/K)$ (<0.08ms lookup) across large prompt cache sets.
  - Incremental online centroid updates on entry insertions, candidate cluster distance ranking, inverted cluster search with fallback, and deterministic monotonic sequence counter LRU eviction.
  - Native integration with `SinapsClient` via `clusteredCache` option with automatic hit/miss metrics (`getStats()`).
- **Swarm Multi-Model Tournament & Voting Consensus (`TournamentConsensusEngine`, `AgentSwarm.runTournament`, `src/core/TournamentConsensus.ts`)**:
  - Multi-agent deliberation across diverse LLMs with pairwise cosine similarity matrix computation and semantic clustering.
  - Plurality majority voting, Borda-count positional ranking, and reliability-weighted consensus scoring with automated confidence interval estimation [0.0–1.0].
  - Minority dissent extraction identifying non-conforming perspectives and optional Master Synthesizer escalation.
  - Automated Direct Preference Optimization (DPO) dataset distillation pairing the consensus winner as `chosen` and the primary minority dissenter as `rejected` directly into `client.distiller`.
- **KV-Cache Prefix Pinning Optimizer (`KvCacheOptimizer`, `client.kvCache`, `request.pinKvCache`, `src/core/KvCacheOptimizer.ts`)**:
  - 3-tier message partitioning: deterministic Static Prefix (system instructions, role definitions), Stable Memory (episodic memory, knowledge graph triples), and Volatile Tail (user query, runtime context).
  - Automated relocation of volatile ISO timestamps from system prompts into a standardized `[RUNTIME_CONTEXT]` header at the user message tail to maintain byte-identical prefixes.
  - Deterministic lexicographical canonicalization of function and tool schemas to guarantee byte-identical prompt cache hits across Claude 3.7/3.5, Gemini 4/2.5, and GPT-4.1.
  - Real-time cache hit predictability, stable prefix token count calculation, and FinOps prompt cache dollar savings estimation.
  - Lifecycle hook `onKvCachePartition` reporting partitioned token boundaries and cache hit eligibility.
- **Example 47 (`examples/47-clustered-cache-tournament-and-prefix-pinning.ts`)**:
  - Runnable end-to-end demonstration showcasing sub-0.1ms clustered semantic cache lookup, 3-model swarm tournament consensus with minority dissent and DPO distillation, and 3-tier KV-cache prefix pinning with timestamp relocation.
- **Test Suite Expansion**: Added 19 new unit tests across 3 new test suites (`ClusteredSemanticCache.test.ts`, `TournamentConsensus.test.ts`, `KvCacheOptimizer.test.ts`), plus client and swarm integration assertions; total **608/608 tests passing across 60 test suites (100% pass rate)**.
### Added
- **In-Process Semantic Prompt Router (`SemanticRouter`, `client.semanticRouter`, `src/core/SemanticRouter.ts`)**:
  - Sub-millisecond vector centroid classification and automatic model routing directly to specialized LLMs (`claude-3-7-sonnet`, `gemini-2.5-flash-lite`, `o3-mini`, etc.) without LLM classifier roundtrips.
  - L2-normalized 128-dimensional character 3-gram and token hashing vectorizer with stop-word dampening, pre-computed route centroids, and exemplar sample vectors.
  - Dual scoring algorithm evaluating both exemplar cosine similarity and route centroid distance with configurable confidence thresholds.
  - Native integration with `SinapsClient` via `semanticRouter` option, automated query classification in `chat.completions.create`, and `onSemanticRouteMatch` lifecycle event hook.
- **Synthetic Dataset Distiller (`DatasetDistiller`, `client.distiller`, `src/core/DatasetDistiller.ts`)**:
  - In-process curation and real-time generation of fine-tuning datasets from live production interactions and multi-agent trajectories.
  - DPO (Direct Preference Optimization) pair recording (`recordDpo`) exporting HuggingFace/TRL compatible JSONL format (`prompt`, `chosen`, `rejected`).
  - SFT (Supervised Fine-Tuning) multi-turn conversation recording (`recordSft`) exporting standard OpenAI / Axolotl format (`messages: ChatMessage[]`).
  - Integrated PII redaction via `PIIGuardrails` sanitizing names, emails, phones, API keys, and credit cards before export.
  - Optional `StateStorage` persistence with metadata filtering, tag search, and token volume estimation.
- **Autonomous DPO Pair Recording in Swarm Loops (`AgentSwarm.runActorCritic`)**:
  - Built-in `recordDpo` option inside `runActorCritic` automatically pairing initial flawed drafts as `rejected` and actor-critic approved revisions as `chosen` directly into `client.distiller`.
- **Example 46 (`examples/46-semantic-router-and-dataset-distiller.ts`)**:
  - Runnable end-to-end demonstration featuring sub-millisecond semantic routing across coding, math, and customer support queries, automatic DPO pair recording via Actor-Critic swarm, and HuggingFace/TRL JSONL dataset export.
- **Test Suite Expansion**: Added 14 new unit tests across 2 new test suites (`SemanticRouter.test.ts`, `DatasetDistiller.test.ts`), plus client and swarm integration assertions; total **589/589 tests passing across 57 test suites (100% pass rate)**.

## [3.2.0] - 2026-11-11
### Added
- **Actor-Critic Self-Correcting Consensus Swarm Loop (`AgentSwarm.runActorCritic`, `client.swarm.runActorCritic`)**:
  - Automated multi-turn feedback cycle between worker specialist and quality reviewer agents.
  - Guided revision iterations adjusting solution against rubric scores and actionable critiques until approved.
  - Emits live iteration progress events (`onIteration`) with full revision history tracking.
- **Streaming Durable Workflows (`DurableWorkflowEngine.onStep`)**:
  - Event listener subscription for workflow step records enabling live streaming to WebSockets or SSE clients.
- **Permanent Checkpoint Purge (`DurableWorkflowEngine.deleteWorkflow`)**:
  - Full compliance with user data deletion rights under UU PDP No. 27/2022 and GDPR Art. 17.
- **Example 45 (`examples/45-actor-critic-consensus-swarm.ts`)**:
  - Practical demonstration of tax calculation code generation refined through Actor-Critic reviews and live workflow event streaming.
- **Test Suite Verification**: Added 2 new unit tests; total 575/575 tests passing across 55 test suites (100% pass rate).

## [3.1.0] - 2026-11-11
### Added
- **AWS Bedrock Provider with Zero-Dependency SigV4 Signer (`AwsBedrockProvider`, `src/providers/AwsBedrockProvider.ts`)**:
  - Converse API (`/model/{modelId}/converse`) integration supporting Claude 3.7/3.5, Amazon Nova (Pro/Lite/Micro), Meta Llama 3.3/3.1, and Mistral Large.
  - Zero-dependency AWS SigV4 request signer implemented directly with Web Crypto (`crypto.subtle`) without `@aws-sdk/client-bedrock-runtime`.
  - Automatic tool calling, JSON schema mapping, system prompt translation, and session token support.
- **Azure OpenAI Service Provider (`AzureOpenAiProvider`, `src/providers/AzureOpenAiProvider.ts`)**:
  - Custom deployment endpoint resolution (`https://{resourceName}.openai.azure.com/openai/deployments/{deploymentId}`).
  - Dual authentication: Azure `api-key` header and Microsoft Entra ID Bearer tokens.
  - Complete support for Chat Completions, Embeddings API, rate limit header extraction, and streaming SSE.
- **Steganography Firewall 2.0 (`SecurityGuardrails`, `src/core/SecurityGuardrails.ts`)**:
  - Real-time detection and neutralization of hidden Zero-Width characters (`\u200B`, `\u200C`, `\u200D`, `\uFEFF`, `\u2060`, `\u180E`), tag characters (ASCII smuggling `\u{E0000}-\u{E007F}`), and Bidi text direction overrides (`\u202A-\u202E`).
  - Pre-scan Unicode NFKC normalization exposing obfuscated prompt injections and jailbreak attacks.
- **Atomic Concurrency Deep-Merge for Multi-Agent Swarms (`deepMergeContext`, `SwarmContext.merge`, `src/core/AgentSwarm.ts`)**:
  - Deterministic recursive deep merge preventing data loss during concurrent subagent fan-out in `AgentSwarm.runParallel`.
  - Array union deduplication (`arrayStrategy: 'union' | 'concat' | 'replace'`) and custom conflict callback handler (`onContextConflict`).
- **2 New Runnable Examples**:
  - `examples/43-aws-bedrock-and-azure-openai.ts`: End-to-end enterprise cloud provider setup, failover, and invocation.
  - `examples/44-steganography-firewall-and-parallel-merge.ts`: Steganography neutralization and parallel context deep-merge.
- **Test Suite Expansion**: Added 17 new unit tests; total 573/573 unit tests passing across 55 test suites with 100% pass rate.

## [3.0.0] - 2026-11-08
### Added
- **Unified In-Process Cognitive Brain (`CognitiveBrain`, `client.brain`, `src/core/CognitiveBrain.ts`)**:
  - Tri-Memory Fusion architecture synthesizing Episodic Memory (facts), Knowledge Graph (relational triples & multi-hop traversal), and Hybrid RAG (BM25 + Dense Vectors) in a single declarative call (`client.brain.retrieveContext`).
  - Dynamic Markdown prompt injection (`[UNIFIED COGNITIVE BRAIN CONTEXT]`) with in-memory LRU tracking and memory caps.
- **Parallel Subagent Swarm with Map-Reduce (`AgentSwarm.runParallel`, `client.swarm.runParallel`)**:
  - High-throughput parallel concurrent execution of specialist subagents (`Promise.all`) with context isolation.
  - Optional synthesizer/aggregator agent that consolidates parallel findings into a unified, definitive response.
- **Human-in-the-Loop (HITL) Workflow Suspension (`DurableWorkflowEngine`)**:
  - `suspendForApproval` and `resolveApproval` methods transitioning workflow status to `waiting_approval`.
  - Atomic persistence to `StateStorage` preventing automated continuation until explicit human approval.
- **Universal External MCP Client Ingestion (`McpClientConnector`, `client.mcp.connectExternalServer`)**:
  - Connects to external MCP servers over HTTP/SSE or Stdio transports, completes initialize handshake, discovers tools, and mounts them with automatic namespace prefixing.
- **Autonomous API Schema Drift Healer (`AutonomousDriftHealer`, `src/core/AutonomousDriftHealer.ts`)**:
  - Dynamic parameter key alias resolution (camelCase vs snake_case, Levenshtein matching), recursive type coercion, smart defaults, and upstream provider error diagnosis.
- **OpenTelemetry GenAI Semantic Conventions v1.30+ Tracing (`src/utils/tracingExporter.ts`, `client.exportOtelTraces`)**:
  - Pure JSON OTLP Traces (`/v1/traces`) emitting standard distributed spans for GenAI operations without external dependencies.
- **Confidence-Calibrated Early-Exit Cascading (`evaluateResponseConfidence`, `LlmOptimizer.evaluateConfidence`)**:
  - Analyzes response uncertainty phrases and length truncation to trigger automatic escalation from light models to frontier reasoning models.
- **3 New Runnable Examples (Examples 40–42)** and 14 new unit tests; total 556/556 unit tests passing across 53 test suites with 100% pass rate.

## [2.13.4] - 2026-11-05
### Fixed
- **GitHub Packages Userconfig Authentication**: Injected `_authToken` into both `$NPM_CONFIG_USERCONFIG` runner path and project `.npmrc` to satisfy `npm 11+` strict auth resolution for `npm.pkg.github.com`.

## [2.13.3] - 2026-11-05
### Fixed
- **GitHub Packages Publication Scripts**: Bypassed prepublish scripts with `--ignore-scripts` during scoped package upload to GitHub Packages (`npm.pkg.github.com`), preventing inter-package dependency resolution conflicts.

## [2.13.2] - 2026-11-05
### Added
- **Dual Registry Publication (GitHub Packages)**: Automated publication of `@roedyrustam/sinapsai` to GitHub Packages (`npm.pkg.github.com`) alongside official NPM registry release, linking the package directly to the GitHub repository Packages sidebar.
### Fixed
- **CLI Windows Path Normalization**: Normalized backslash separators (`\`) when invoking `sinapsai` via `npx` or `node dist/cli/index.js` on Windows.
- **Repository URL Format**: Cleaned git repository URL in `package.json` for seamless GitHub Packages auto-linking.

## [2.13.1] - 2026-11-04
### Fixed
- **CLI Cross-Platform Entry Point**: Normalized Windows path separators (`\`) when invoking `sinapsai` via `npx` or `node dist/cli/index.js`.
- **CLI Test Matcher**: Dynamic version pattern matching in CLI test suite.

## [2.13.0] - 2026-11-04
### Added
- **Zero-Dependency Type-Safe Schema Builder (`s`, `src/utils/schema.ts`, `client.s`)**:
  - Fluent, Zod-like schema declaration engine (`s.object`, `s.string`, `s.number`, `s.boolean`, `s.array`, `s.enum`, `s.any`).
  - Native runtime validation and automatic type coercion without external dependencies.
  - Direct compilation to standard JSON Schema, OpenAI `ToolDefinition` (`s.toToolDefinition`), and Model Context Protocol (`s.toMcpTool`).
- **In-Process Knowledge Graph & GraphRAG Engine (`KnowledgeGraph`, `client.graph`, `src/core/KnowledgeGraph.ts`)**:
  - In-memory adjacency list knowledge graph with Subject-Predicate-Object triples.
  - Rule-based entity & relation extraction from unstructured text without external NLP libraries.
  - Multi-hop Breadth-First Search (BFS) graph traversal with path decay scoring.
  - Connected subgraph extraction and synthesis into Markdown for LLM prompt context injection.
- **Durable Agent Workflows & State Checkpoint Engine (`DurableWorkflowEngine`, `client.workflows`, `src/core/DurableWorkflow.ts`)**:
  - Resilient step-by-step checkpointing for autonomous agent loops and multi-agent swarms.
  - Atomic step recording, tool call idempotency, and shared state persistence via `StateStorage`.
  - Seamless recovery and replay (`resume`) to continue interrupted workflows without duplicate tool execution.
- **In-Process LLM Evals & Faithfulness Guardrail (`LlmEvals`, `client.evals`, `src/core/LlmEvals.ts`)**:
  - RAG faithfulness and groundedness scoring (sentence-level claim verification against reference context).
  - Prompt relevance scoring measuring keyword coverage and answer alignment.
  - In-process zero-dependency toxicity, threat, hate speech, and profanity auditing.
- **Standalone CLI & OpenAI-Compatible Local Gateway Server (`sinapsai serve`, `src/cli/`)**:
  - Executable bin CLI (`npx sinapsai`) with zero external web server frameworks.
  - Endpoints: `POST /v1/chat/completions` (streaming SSE & non-streaming), `POST /v1/embeddings`, `GET /v1/models`, `GET /health`, and `GET /metrics`.
  - Built-in multi-provider failover, circuit breaking, rate limiting, and Prometheus exposition.
- **Standalone Model Context Protocol (MCP) Stdio Server (`sinapsai mcp`)**:
  - Native JSON-RPC 2.0 transport over stdin/stdout for instant integration into Cursor IDE, Claude Desktop, Antigravity, and Windsurf.
- **WebRTC SDP Negotiation Engine (`client.realtime.negotiateWebRtc`)**:
  - REST SDP offer/answer exchange enabling ultra-low latency (<150ms) bidirectional voice streaming.

## [2.12.1] - 2026-11-03
### Changed
- Automated CI/CD workflow for automated npm release publishing on push to main with provenance attestation and version detection.

## [2.12.0] - 2026-10-28
### Added
- **Speculative Multi-Draft Consensus & AI Arbitration (`ConsensusEngine`, `client.consensus`)**:
  - **Parallel Speculative Drafting**: Simultaneously requests candidate completions from multiple diverse models (e.g. `gemini-2.5-flash-lite`, `llama-3.3-70b-versatile`, `gpt-4o-mini`).
  - **In-Process Pairwise Cosine Similarity**: Evaluates consensus score using bag-of-words / TF vectors without external vector database dependencies.
  - **Autonomous Supreme AI Judge Arbitration**: Automatically detects divergence below threshold and escalates candidate drafts to an authoritative judge model (e.g. `gemini-2.5-pro` or `claude-3-7-sonnet`) to eliminate hallucinations and synthesize the definitive response.
  - **Fail-Soft Candidate Resilience**: Continues evaluation even if a subset of candidate models encounter rate limits or timeouts.
- **In-Process Long-Term Episodic Vector Memory (`EpisodicMemory`, `client.memory`)**:
  - **User & Tenant Partition Isolation**: Safely silos episodic knowledge facts across multi-tenant applications.
  - **Subword Character N-Gram Vectorizer**: Pure TypeScript embedding with character trigram hashing for zero-dependency semantic cosine matching.
  - **Dynamic Prompt Injection (`injectIntoMessages`, `injectContext`)**: Enriches outgoing `ChatMessage[]` with retrieved memory facts in system instructions (`[LONG-TERM EPISODIC MEMORY / USER FACTS]`).
  - **StateStorage Persistence**: Full backing support for `InMemoryStorage`, `RedisStorage`, `CloudflareKVStorage`, and `D1Storage`.
- **In-Process Hybrid RAG Engine (`HybridRagEngine`, `client.rag`)**:
  - **Semantic Document Chunker (`chunkDocument`)**: Splits text into clean paragraph or sentence blocks with configurable token sizes and overlapping tails.
  - **Okapi BM25 Inverted Index (`Bm25Index`)**: Pure TypeScript Robertson-Spärck Jones BM25 scoring for exact keyword precision.
  - **Reciprocal Rank Fusion (`reciprocalRankFusion`)**: Combines sparse lexical rankings and dense semantic vectors into a unified rank list with mathematical robustness.
  - **Prompt Synthesis (`formatForPrompt`)**: Automatically synthesizes retrieved context blocks ready for system prompt ingestion.
- **Real-Time Multimodal Voice & WebSocket Client (`RealtimeClient`, `RealtimeSession`, `client.realtime`)**:
  - **Zero-Dependency Native WebSocket**: Direct full-duplex bi-directional streaming for OpenAI Realtime (`gpt-4o-realtime-preview`) and Google Gemini Multimodal Live (`gemini-2.0-flash-exp`).
  - **Unified Event Dispatcher**: Emits `onTextDelta`, `onAudioDelta` (PCM16 base64 chunks), `onError`, and `onClose`.
  - **Turn & Audio Control**: Methods for `sendText`, `sendAudio`, and `commitAudio`.
- **Agent Swarm Micro-Economy Budget Wallets (`SwarmAgentWallet`, `AgentWalletExceededError`)**:
  - Sets hard `maxCostUsd` and `maxTokens` spending caps per specialist agent in `AgentSwarm`.
  - Emits detailed `agentSpendBreakdown` per agent in `SwarmResult`.
- **Autonomous MCP Tool Argument Coercion & Self-Healing (`coerceToolArguments`, `selfHealingHint`)**:
  - Automatically coerces numeric strings to numbers, boolean strings to booleans, and JSON strings to parsed objects based on the tool's JSON Schema.
  - Appends diagnostic `selfHealingHint` with allowed schema properties on tool handler errors, enabling autonomous agent loops to retry and self-heal.
- **Universal LLM Optimization Engine (`LlmOptimizer`, `client.llmo`, `client.optimizePrompt`)**:
  - **Code-Block Aware Prompt Minification (`minifyProsePreservingCode`)**: Intelligently trims excessive horizontal spacing, tabs, and multi-line breaks while leaving indented markdown code blocks (````` ``` ... ``` ````) 100% untouched. Supports `lossless` and `aggressive` conversational fluff pruning modes.
  - **System Instruction Deduplication (`deduplicateSystemInstructions`)**: Automatically aggregates and deduplicates repeated rule statements across multiple system messages in conversational history.
  - **Deterministic KV-Cache Prefix Alignment (`canonicalizeTools`)**: Lexicographically sorts tool definitions and JSON schema parameters recursively across all providers, guaranteeing byte-identical prefix token hashes for maximum KV-cache hit affinity.
  - **Adaptive Multi-Signal Complexity Analysis & Model Cascading (`analyzeComplexity`, `autoCascadeModel`)**:
    - Analyzes math/code blocks, deep reasoning keywords, turn depth, and tool history to compute a normalized complexity score [0.0, 1.0].
    - Automatically routes incoming prompts to the optimal tier: `tier1` (Fast/Light e.g. `gemini-2.5-flash-lite`), `tier2` (Standard e.g. `gemini-2.5-flash`), or `tier3` (Deep Reasoning e.g. `gemini-2.5-pro`, `claude-3-7-sonnet`).
  - **Dynamic Thinking Budget Allocation**: Computes optimal reasoning token budgets (0, 2048, 8192) based on prompt complexity signals.
  - **FinOps Savings Telemetry (`llmoMetrics`)**: Emits `totalOptimizedRequests`, `totalTokensSaved`, `totalEstimatedUsdSaved`, `averageCompressionRatio`, and `cascadedRequestsCount` via `client.getMetrics().llmoMetrics`.
- **Standard LLMO & GEO Manifests (`llms.txt` & `llms-full.txt`)**:
  - Published concise and exhaustive markdown specifications conforming to the open `llms.txt` standard for instantaneous, zero-hallucination ingestion by AI search engines, Perplexity, Cursor, Windsurf, Claude, and Gemini.
- **4 New Runnable Examples (Examples 32–35)**:
  - `32-speculative-consensus-and-arbitration.ts`
  - `33-episodic-memory-and-context-injection.ts`
  - `34-hybrid-rag-bm25-and-vector.ts`
  - `35-realtime-voice-and-websocket.ts`
- **Comprehensive Unit Testing**:
  - 32 new unit tests added across 4 new test suites (`ConsensusEngine.test.ts`, `EpisodicMemory.test.ts`, `HybridRag.test.ts`, `RealtimeClient.test.ts`).
  - **461/461 tests passing across 40 test suites** with 100% pass rate.

## [2.11.0] - 2026-10-27
### Added
- **In-Process Multi-Agent Swarm & Agent-to-Agent (A2A) Handoff Protocol (`AgentSwarm`, `client.swarm`)**:
  - **Specialist Agent Definitions (`SwarmAgentConfig`)**: Define role-based autonomous agents with individual system instructions, model overrides (e.g. fast triage model vs frontier coding model), reasoning budgets, tools, and authorized handoff targets.
  - **Automated A2A Handoff Tool Synthesis**: Automatically generates `transfer_to_<agent_id>` functions with parameters `reason` and `context_updates`, enabling models to seamlessly delegate tasks without manual prompt hacking.
  - **Shared Memory Context (`SwarmContext`)**: Thread-safe in-process state store updated dynamically across agent turns, injected automatically into subsequent agent system instructions (`[SHARED SWARM CONTEXT]`).
  - **A2A Agent Card Exporter (`exportAgentCards`)**: Exports discovery manifests conforming to the open `/.well-known/agent.json` Agent-to-Agent standard, describing capabilities, streaming support, and skills.
  - **Both Non-Streaming & Real-Time Streaming Modes**:
    - `swarm.run({ task, context })`: Returns complete `SwarmResult` with final text, step breakdown by agent, and cumulative cost.
    - `swarm.runStream({ task, context })`: Asynchronous generator streaming real-time events (`agent-start`, `text-delta`, `reasoning-delta`, `tool-call-start`, `tool-call-result`, `handoff`, `done`).
  - **Cycle & Loop Detection**: Built-in `maxHandoffs` guard preventing infinite ping-pong loops between delegating agents.
  - **Integration with MCP Tool Bridge**: Swarm agents seamlessly inherit tools registered on `client.mcp` or specify custom tool subsets.
- **Runnable Example 30 (`examples/30-multi-agent-swarm-and-a2a-handoff.ts`)**:
  - Full demonstration of multi-agent swarm orchestration with Triage, Cloud Architect, and AppSec Engineer specialists exchanging shared state and executing A2A handoffs.

## [2.10.0] - 2026-10-27
### Security & Bug Fixes
- **ReDoS & Infinite Loop Prevention in `SecurityGuardrails` (`src/core/SecurityGuardrails.ts`)**:
  - Patched an infinite loop vulnerability where custom regex patterns matching empty strings caused `globalRegex.exec` to stall at the same offset forever, freezing the Node.js/Edge worker thread. Added explicit `globalRegex.lastIndex++` advance on zero-length matches.
  - Replaced string-based `sanitizedText.replace` with a replacer function `() => redactedReplacement` to prevent unintended substitution pattern evaluation when matched prompt text contains `$` characters (e.g. `$$`, `$1`, `$&`).
- **Prototype Pollution Defense in `GeminiAgentBooster` (`src/core/GeminiAgentBooster.ts`)**:
  - Filtered out `__proto__`, `constructor`, and `prototype` keys during recursive lexicographical tool and schema canonicalization (`canonicalizeJsonValue`) to prevent prototype pollution from untrusted schema inputs.
- **Streaming Tool-Name Deduplication in `streamAccumulator` (`src/utils/streamAccumulator.ts`)**:
  - Fixed an accumulator bug where providers streaming the complete tool name in multiple consecutive SSE chunks (e.g. Google Gemini, Ollama) resulted in duplicated concatenated names (e.g. `getWeathergetWeather`).
- **Atomic Rate Limiter Increment with Expiry (`StateStorage`, `RateLimiter`)**:
  - Extended `StateStorage.increment(key, ttlSeconds)` across `InMemoryStorage`, `RedisStorage`, `D1Storage`, and `CloudflareKVStorage` to accept an optional TTL, eliminating a race condition in `GatewayRateLimiter` where concurrent initial requests could overwrite counters.

### Added
- **First-Class Google Context Caching API on `SinapsClient` (`client.contextCache`)**:
  - Exposed direct lifecycle management for Google Gemini Context Caching:
    - `client.contextCache.create(options)`: Creates a cached content resource on Google Gemini.
    - `client.contextCache.get(name)`: Retrieves cached content metadata.
    - `client.contextCache.list(pageSize?)`: Lists active cached contents.
    - `client.contextCache.delete(name)`: Deletes cached content by name.
    - `client.contextCache.evaluateEligibility(request, minTokenThreshold?)`: Evaluates static prefix token counts against the 32,768-token threshold for 75%–90% prompt cost savings.
- **Automatic Gemini 4 Frontier Availability Fallback Invariant (`Router.getCandidateModels`)**:
  - Automatically appends `gemini-3.8-flash` to candidate models whenever `gemini-4-pro`, `gemini-4-argon`, or `gemini-4-flash` is requested and the provider is Gemini, ensuring seamless degradation if frontier models are regionally unprovisioned or rate-limited.
- **Massively Parallel Tool Execution in `client.runWithToolsStream()`**:
  - Upgraded multi-step streaming agent loops to execute batch tool calls concurrently with `Promise.all` rather than serial blocking, drastically cutting turnaround latency for multi-tool LLM responses while maintaining real-time event emission.
- **Runnable Example 29 (`examples/29-gemini-context-caching-and-parallel-agents.ts`)**:
  - Demonstrates Google Context Caching lifecycle, eligibility evaluation, and massively parallel tool execution in streaming agent loops.

## [2.9.0] - 2026-10-23
### Added
- **Gemini Agent Booster & KV-Cache Prefix Optimizer (`GeminiAgentBooster`, `canonicalizeJsonValue`)**:
  - **Dynamic Thinking Budget Allocation (`thinkingBudget: 'auto'`)**: Automatically analyzes prompt complexity (context length, code/math blocks, architectural/debugging signals, tool count, JSON schema enforcement, and turn depth) and maps it to optimal token budgets (`0`, `2048`, `8192`, or `32768`) across `GeminiProvider`, `AnthropicProvider`, and `XAiProvider`.
  - **Deterministic KV-Cache Prefix Pinning (`canonicalizeTools`, `canonicalizeRequest`)**: Lexicographically sorts tool definitions by `function.name` and recursively sorts `parameters` JSON schema keys so identical tool sets always generate byte-identical prefixes for 75%–90% prompt cache hits and exact router cache hits.
  - **Context Cache Eligibility Analyzer (`evaluateContextCacheEligibility`)**: Estimates static prefix tokens (system instructions + canonical tool schemas) and reports eligibility and FinOps savings ratio against the 32,768-token threshold.
- **Streaming Autonomous Multi-Step Agent Loop (`client.runWithToolsStream()`)**:
  - Async generator (`AsyncGenerator<AgentStreamEvent, RunWithToolsResult>`) yielding real-time events (`step-start`, `text-delta`, `reasoning-delta`, `tool-call-start`, `tool-call-result`, `step-finish`, and `done`).
  - Reconstructs fragmented `tool_calls` arguments across arbitrary SSE chunks, invokes registered MCP tools via `McpToolBridge`, appends `role: 'tool'` results to conversation history, and tracks `totalTokens` and `totalCostUsd`.
- **Streaming Reversible PII Tokenization Vault (`PIIGuardrails.restoreStream`, `createStreamTextRestorer`)**:
  - Stateful sliding-window detokenizer that restores surrogate PII tokens (`{{PII_EMAIL_1}}`, etc.) across arbitrary SSE chunk boundaries with 0ms buffering delay for normal text.
  - Automatically enabled in `SinapsClient.chat.completions.create({ stream: true })` when `piiGuardrails: { reversible: true }` is configured.
  - Deterministic left-to-right surrogate token index assignment (`_1`, `_2`) in `PIIGuardrails.tokenize()`.
- **Runnable Example 28 (`examples/28-gemini-agent-booster-and-streaming-agent.ts`)**:
  - End-to-end showcase of `GeminiAgentBooster`, `thinkingBudget: 'auto'`, Streaming Reversible PII Vault, and `client.runWithToolsStream()`.

## [2.8.1] - 2026-10-23
### Added
- **Gemini 4 Argon & Availability Fallback Invariant (`GEMINI_MODELS.ARGON_4`, `GEMINI_AVAILABILITY_FALLBACKS`)**:
  - Added canonical `GEMINI_MODELS.ARGON_4` (`'gemini-4-argon'`) and `GEMINI_MODELS.FLASH_3_8` (`'gemini-3.8-flash'`) constants with built-in 2026 pricing in `GEMINI_DEFAULT_PRICING`.
  - Added automatic availability fallback matrix (`GEMINI_AVAILABILITY_FALLBACKS`) and `enableAvailabilityFallback` option in `GeminiProvider`, degrading `gemini-4-argon`, `gemini-4-pro`, and `gemini-4-flash` seamlessly to `gemini-3.8-flash` (and `gemini-2.0-flash`) when unprovisioned or rate-limited.
- **Provider Attribution on Streaming Chunks (`chunk.provider`)**:
  - Enriched `UnifiedApiStreamChunk` with optional `provider?: string` property so streaming consumers and rate limiters know the exact provider ID serving each stream chunk.
### Fixed
- **Gemini Frontier Options Forwarding (`SinapsClient` & Vercel AI SDK Adapter)**:
  - Forwarded `cachedContent`, `googleSearch`, and `codeExecution` through `SinapsClient.chat.completions.create()` and `SinapsModelSettings` (`SinapsLanguageModel`) so native Google Context Caching, Live Search Grounding, and Python Code Execution Sandbox work end-to-end.
- **Multimodal Prompt Injection Inspection (`SecurityGuardrails.scanMessages`)**:
  - Extended `SecurityGuardrails` to inspect and sanitize text parts inside multimodal `ContentPart[]` arrays, closing a security bypass where prompt injections or custom blocked patterns embedded in multimodal messages could evade detection.
- **Collision-Resistant 64-Bit Cache Keys (`Router.computeCacheKey`, `Router.computeEmbeddingCacheKey`)**:
  - Upgraded exact cache hashing from 32-bit DJB2 to a 64-bit dual-hash (`hashString64`) and included `tools`, `toolChoice`, `responseFormat`, `thinkingBudget`, `reasoningEffort`, `cachedContent`, `googleSearch`, and `codeExecution` in `computeCacheKey` (plus `dimensions` in `computeEmbeddingCacheKey`) to prevent cross-configuration cache collisions.
- **Provider-Scoped Rate Limiting & Streaming Token Balancing (`GatewayRateLimiter`, `SinapsClient`)**:
  - Added `Router.getPrimaryCandidateProviderId()` and prefix-aware `GatewayRateLimiter.matchProviderRule()` (e.g., matching `'groq'` against auto-generated `'groq-xxx'` provider IDs) so `providerRules` enforce and adjust tokens accurately across both non-streaming and streaming completions.
- **Gemini Embedding API Key Security & Timeout (`GeminiProvider.generateEmbedding`)**:
  - Removed API key leakage from the query string (`?key=...`) in `GeminiProvider.generateEmbedding`, sending credentials exclusively via the `x-goog-api-key` HTTP header, and added `AbortController` timeout enforcement (`timeoutMs`) with `linkAbortSignal` cleanup.

## [2.8.0] - 2026-10-20
### Added
- **In-Process Model Context Protocol (MCP) Tool Bridge (`McpToolBridge`)**:
  - Zero-dependency in-process MCP registry for registering local tools with JSON Schemas and asynchronous execution handlers.
  - Bi-directional schema conversion between MCP `McpTool` and OpenAI/Unified `ToolDefinition` formats (`bridge.toUnifiedTools()`, `bridge.getTools()`, `McpToolBridge.toToolDefinition()`, `McpToolBridge.fromToolDefinition()`).
  - Error-resilient execution: `bridge.executeToolCall()` and `bridge.executeToolCalls()` parse arguments safely, invoke handlers, and catch errors gracefully (`isError: true`) without crashing the process.
  - Standard Model Context Protocol JSON-RPC 2.0 protocol dispatching (`bridge.handleJsonRpc()`) supporting `initialize`, `notifications/initialized`, `tools/list`, `tools/call`, and `ping`, enabling direct plug-and-play integration with external MCP clients (Claude Desktop, Cursor, Antigravity) and Stdio/SSE worker processes.
  - Configurable tool execution timeout (`timeoutMs` per tool definition, `toolTimeoutMs` in agent loop) racing tool execution against a timer to prevent runaway promises.
  - Bulk registration (`bridge.registerTools()`) and `bridge.size` property for convenient inspection.
  - Immediate `AbortSignal` checking before and during tool execution.
- **Autonomous Multi-Step Agent Tool-Calling Loop (`client.runWithTools()`)**:
  - High-level ergonomic method automating multi-step tool-calling workflows: iteratively queries LLM models, invokes requested MCP tools, feeds results back into conversation history (`role: 'tool'`), and returns the final response, reconstructed messages, and accurate `totalCostUsd`.
  - Granular control with `maxSteps` (default: 5) to guard against runaway loops.
  - Real-time step telemetry with `onStep` callbacks emitting `stepIndex`, `assistantMessage`, `toolCalls`, `toolResults`, `durationMs`, and token `usage`.
  - Accessible directly on `SinapsClient` via `client.mcp` and `client.runWithTools()`.
- **Reasoning Content & Streaming Usage Extraction in Ollama & Mistral**:
  - `OllamaProvider`: Extract `reasoning_content` in both non-streaming completions and streaming chunks for DeepSeek-R1 and reasoning models running locally.
  - `OllamaProvider`: Added streaming usage tracking (`stream_options: { include_usage: true }`, `prompt_eval_count`, `eval_count`) ensuring accurate sliding-window token adjustment.
  - `MistralProvider`: Added `reasoning_content` support and streaming usage extraction.
- **Runnable Example 27 (`examples/27-mcp-tool-bridge-and-agent-loop.ts`)**:
  - Comprehensive demonstration of in-process MCP tool registration, bi-directional schema conversion, JSON-RPC 2.0 dispatching, and live autonomous agent loop.
### Fixed
- **Adaptive Routing Sub-Millisecond Latency Clamp (`Router.calculateAdaptiveScore`)**:
  - Replaced falsy logical OR (`pm.averageLatencyMs || 200`) with nullish coalescing (`pm.averageLatencyMs !== undefined ? pm.averageLatencyMs : 200`), ensuring 0ms and sub-millisecond responses from ultra-fast local/mock providers clamp to the optimal 30ms floor instead of penalizing them with a 200ms default latency.
- **New Unit Tests**:
  - Added 29 new test cases across `McpBridge.test.ts`, `OllamaProvider.test.ts`, and `MistralProvider.test.ts` (total **387 tests** passing across **33 test suites** with 100% Biome cleanliness).

## [2.7.1] - 2026-10-20
### Added
- **Transparent Provider Attribution (`response.provider`)**:
  - Enriched `UnifiedApiResponse` with optional `provider?: string` property denoting the exact provider ID fulfilling the request across primary and fallback executions.
  - Automatically populated in single provider executions and speculative hedged requests (`raceResult.winnerProvider.id`).
- **Streaming Rate Limit Token Balancing**:
  - Implemented automatic token adjustment for streaming chat completions: wrapped streaming async generator tracks accumulated `usage` and invokes `adjustTokens()` in `finally` upon stream completion, preventing sliding-window token drift.
- **Observability Exporter Aliases (`toPrometheusMetrics`, `toOtelMetrics`)**:
  - Added ergonomic DX alias methods `client.toPrometheusMetrics()` and `client.toOtelMetrics()` across both `SinapsClient` and `Router`.
- **Public Type Re-Exports in `sinapsai/types`**:
  - Re-exported `SinapsClientOptions`, `RouterOptions`, `ExtendedPIIGuardrailsOptions`, `GatewayRateLimitError`, and `GatewayRateLimiter` directly from `src/types/index.ts` for clean, decoupled TypeScript imports.
### Fixed
- **Provider-Scoped Token Adjustment in `GatewayRateLimiter`**:
  - Added `providerId?: string` parameter to `adjustTokens(request, actualTokens, estimatedTokens, providerId?)` and synchronized `scopeKey` resolution with `check()`, ensuring provider-level rate limit rules adjust tokens accurately.

## [2.7.0] - 2026-10-20
### Added
- **In-Process Gateway Rate Limiting (`GatewayRateLimiter`, `GatewayRateLimitError`)**:
  - Zero-dependency sliding-window counter algorithm with sub-window counter weighting to eliminate boundary burst vulnerabilities.
  - Supports Requests Per Minute (RPM) and Tokens Per Minute (TPM) enforcement with automatic heuristic estimation and post-response token usage adjustment (`adjustTokens`).
  - Granular multi-tier rules: global default rules (`defaultRule`), model-specific caps (`modelRules`), provider caps (`providerRules`), and user/tenant partitioning via `keyGenerator` or `request.user`.
  - Configurable actions (`block` throwing `GatewayRateLimitError` or `warn` emitting `onGatewayRateLimitWarning`).
- **Native Prometheus & OpenMetrics Exporter (`exportPrometheusMetrics`)**:
  - Zero-dependency formatting utility `formatPrometheusMetrics` outputting standard OpenMetrics/Prometheus text exposition format.
  - Exposes counters for total requests, completion statuses, tokens (prompt, completion, cached), estimated cost (USD), and per-provider counters and latency gauges.
  - Accessible via `client.exportPrometheusMetrics()` and `router.exportPrometheusMetrics()` with customizable metric prefixes and static labels.
- **Native OpenTelemetry OTLP JSON Exporter (`exportOtelMetrics`)**:
  - Zero-dependency formatting utility `formatOtelMetrics` outputting OTLP v1 JSON `ResourceMetrics` schema directly sendable to any OpenTelemetry collector endpoint (`/v1/metrics`).
  - Accessible via `client.exportOtelMetrics()` and `router.exportOtelMetrics()` with configurable `serviceName`, `serviceVersion`, and custom resource attributes.
- **Native Anthropic Prompt Caching (`promptCaching`)**:
  - Added `promptCaching?: boolean | 'auto'` to `ProviderConfig` for Anthropic Claude.
  - Automatically injects `anthropic-beta: prompt-caching-2024-07-31` HTTP header and structures system prompts with `cache_control: { type: 'ephemeral' }` for prefixes >1,024 tokens.
  - Unified token extraction for `cache_creation_input_tokens` and `cache_read_input_tokens` mapped into `UnifiedApiUsage.cachedPromptTokens` across both non-streaming responses and streaming `message_start` / `message_delta` events.
- **Strict `HALF_OPEN` Canary Probing on `CircuitBreaker` (Anti-Thundering-Herd)**:
  - Enforced single-canary probe admission when recovering from `OPEN` to `HALF_OPEN`.
  - Concurrent requests arriving during canary probe execution are safely shielded (`cb:probe:${providerId}`) and routed to fallback providers via `isAvailable()`, preventing downstream thundering herd crashes.
  - Automatic probe lock cleanup across successes, failures, client aborts, and early stream cancellations.
- **Universal Signal Detach & Memory Safety (`linkAbortSignal`)**:
  - Added zero-dependency `linkAbortSignal` utility in `src/utils/signal.ts` to bridge external client signals with internal timeouts and downstream fetch controllers.
  - Guaranteed deterministic event listener removal in `finally` blocks across all 10 LLM providers (`OpenAiProvider`, `AnthropicProvider`, `GeminiProvider`, `DeepSeekProvider`, `GroqProvider`, `MistralProvider`, `OllamaProvider`, `OpenRouterProvider`, `XAiProvider`, `CohereProvider`).
  - Eliminates Node.js `MaxListenersExceededWarning` and prevents memory leaks in high-concurrency and long-running production environments.
- **Early Stream Consumer Abort & Resource Severing**:
  - Integrated `finally { controller.abort(); cleanupSignal?.(); }` inside streaming async generators across all providers.
  - Breaking or exiting early from an async stream consumer loop (`for await (const chunk of stream) { break; }`) immediately terminates the underlying upstream HTTP connection to eliminate wasted tokens and server bandwidth.

## [2.6.0] - 2026-10-18
### Added
- **Gemini 4.x & Frontier Model Alignment (2026 Edition)**:
  - Added canonical model constants in `GEMINI_MODELS`: `PRO_4` (`gemini-4-pro`), `FLASH_4` (`gemini-4-flash`), `PROJECT_ASTRA` (`gemini-4-flash`), `FLASH_2_0` (`gemini-2.0-flash`), `FLASH_2_0_LITE` (`gemini-2.0-flash-lite`), and `FLASH_THINKING_2_0` (`gemini-2.0-flash-thinking-exp`).
  - Added built-in 2026 default pricing map (`GEMINI_DEFAULT_PRICING`) for automated cost tracking across all Gemini models without requiring manual provider configuration.
- **Native Google Context Caching (`cachedContent`)**:
  - Injected `cachedContent` directly into request payloads for sub-second TTFT and up to 75%–90% cost savings on long contexts (>32k tokens).
  - Implemented zero-dependency Context Caching lifecycle methods on `GeminiProvider`: `createCachedContent()`, `getCachedContent()`, `listCachedContents()`, and `deleteCachedContent()`.
- **Live Google Search Grounding & Dynamic Citations**:
  - Added `googleSearch: true` request option to inject `{ googleSearch: {} }` into Gemini tools.
  - Automatically extracts `candidate.groundingMetadata` (queries, sources, URLs, titles) into `response.grounding` and `message.grounding`.
- **Python Code Execution Sandbox**:
  - Added `codeExecution: true` request option to enable Gemini server-side Python sandbox execution.
  - Formats `executableCode` and `codeExecutionResult` seamlessly into response choices and stream deltas.
- **Universal Reasoning Mapping (`reasoningEffort`)**:
  - Automatically maps `reasoningEffort` (`'low'` -> 2048, `'medium'` -> 8192, `'high'` -> 32768 tokens) to `thinkingConfig.thinkingBudget` for Gemini models when `thinkingBudget` is omitted.
  - Added robust CoT reasoning token extraction supporting both string thoughts and boolean `part.thought`.
- **Multimodal Extension**:
  - Expanded native media file detection in `GeminiProvider` to support documents (`application/pdf`), video (`video/mp4`, `video/webm`), and audio (`audio/mp3`, `audio/wav`).
- **FinOps 75% KV-Cache Pricing Discount in Router**:
  - Updated cost calculations in `Router.ts` (streaming & non-streaming) to factor in the 75% KV-cache discount on `cachedPromptTokens`, providing accurate real-world spend metrics.
### Fixed
- **Turn Alternation in Parallel Tool Execution**:
  - Merged multiple consecutive `role: 'tool'` messages into a single `user` turn containing multiple `functionResponse` parts, eliminating HTTP 400 turn alternation errors on Gemini endpoints.

## [2.5.0] - 2026-10-17
### Added
- **In-Process Dynamic Context Compressor (`ContextCompressor`)**:
  - Zero-dependency token estimation (`estimateMessageTokens`, `estimateTotalTokens`) and atomic tool-call group preservation.
  - Supports `'sliding-window'` and `'middle-out'` context truncation strategies while preserving `system` instructions and preventing orphaned `tool` messages.
- **FinOps Budget Enforcement & Spend Guardrails (`BudgetOptions`, `BudgetExceededError`)**:
  - Configurable hard limits (`maxCostUsd`, `maxTotalTokens`) with automatic pre-flight request blocking (`action: 'block'`) and dynamic warning callbacks (`action: 'warn'`, `onBudgetWarning`).
- **Gemini Provider Security & Structured Outputs Hardening**:
  - Migrated API key authentication from URL query string (`?key=`) to secure `x-goog-api-key` HTTP header across chat, streaming, embeddings, and model discovery.
  - Added full `json_schema` support mapped to `generationConfig.responseSchema` (with automatic `additionalProperties` sanitization).
  - Added `toolChoice` mapping (`auto`, `none`, `required`, and named function) to `toolConfig.functionCallingConfig`.
  - Added automatic `tool_call_id` to function name resolution from assistant history when `msg.name` is omitted.
- **Anthropic Provider Multi-Tool & JSON Schema Enhancements**:
  - Automatically merges consecutive `role: 'tool'` results into a single `user` message content array to prevent HTTP 400 alternation errors during parallel tool execution.
  - Added native `responseFormat` (`json_object` and `json_schema`) system prompt enforcement and `toolChoice: 'none'` handling.
- **DeepSeek Streaming Telemetry & SSE Buffer Flushing**:
  - Enabled `stream_options: { include_usage: true }` and usage chunk extraction (`cachedPromptTokens`) in `DeepSeekProvider` streams.
  - Enhanced `parseSSE` in `src/utils/stream.ts` to flush trailing buffered lines on stream completion.
  - Enhanced `extractJsonFromText` in `src/utils/structuredOutput.ts` with a string-aware balanced bracket scanner.
  - Added RFC 7231 HTTP-date parsing support to `Retry-After` in `parseRateLimitHeaders`.

## [2.4.0] - 2026-10-16
### Added
- **Virtual Model Aliases (`modelAliases`)**: Decouple application logic from vendor strings via runtime alias mapping (`setModelAlias`, `getModelAliases`).
- **Gateway Health Checks & Liveness Probes (`client.checkHealth`)**: Passive circuit state inspection and active 1-token heartbeat pings for Kubernetes/microservices readiness.
- **In-Process Security Guardrails (`SecurityGuardrails`)**: Zero-dependency prompt injection, jailbreak (DAN), delimiter hijacking, and system prompt exfiltration defense (`block`, `sanitize`, `warn`).

## [2.3.0] - 2026-10-16
### Added
- **Adaptive & Smart-Hybrid Dynamic Routing (`strategy: 'adaptive'`)**: Real-time composite provider scoring combining Laplace-smoothed reliability, moving-average latency, and dual-token cost efficiency.
- **Reversible PII Tokenization & Response Vault (`reversible: true`)**: Replaces sensitive PII with deterministic placeholders (`{{PII_EMAIL_1}}`) before LLM dispatch and automatically restores original values in responses.
- **Streaming Tool Call Accumulator (`accumulateStream`)**: Reconstructs streamed text, reasoning tokens, and chunked multi-tool calls into a complete `UnifiedApiResponse`.
- **Resilient Structured JSON Output Extraction (`extractJsonFromText`, `tryExtractJson`)**: Extracts and parses JSON payloads from markdown code blocks and conversational responses.

## [2.2.0] - 2026-10-15
### Added
- **Distributed Edge & Cluster Storage Adapters**: Zero-dependency `CloudflareKVStorage`, `RedisStorage` (Redis/Upstash/Valkey), and `D1Storage` (Cloudflare D1 SQL with auto-migration).
- **Zero-Dependency In-Process PII Guardrails (`PIIGuardrails`)**: Automatic detection and redaction for email, phone, Luhn-validated credit cards, SSN, IP address, IBAN, passport, JWT, and URLs.

## [2.1.0] - 2026-10-15
### Added
- **Official Vercel AI SDK Ecosystem Adapter (`sinapsai/ai-sdk`)**:
  - Implemented the Vercel AI SDK `LanguageModelV1` and `EmbeddingModelV1` specifications with zero external runtime dependencies.
  - Exported subpath `./ai-sdk` in `package.json` (`import { createSinapsAI, sinapsai } from 'sinapsai/ai-sdk'`) and root exports.
  - Full drop-in compatibility with Vercel AI SDK core functions: `streamText`, `generateText`, `streamObject`, `generateObject`, and Next.js 15 Route Handlers.
  - Seamless multi-modal prompt conversion: translates `LanguageModelV1Prompt` (system, user, assistant, tool, images, audio) into unified `ChatMessage[]`.
  - Transparent in-process resilience: requests invoked through Vercel AI SDK automatically benefit from SinapsAI's in-memory Circuit Breaker, automated multi-provider failover, hierarchical model fallback, lowest-latency routing, and semantic cache.
  - Deep Reasoning deltas: streams reasoning tokens (`type: 'reasoning'`) for Claude 3.7 Sonnet, Gemini Flash Thinking, DeepSeek R1, and Groq directly into Vercel AI SDK streams.
  - Full tool calling support: streaming `tool-call` and `tool-call-delta` events for autonomous multi-step agentic execution.
  - Vector embeddings integration: `sinaps.textEmbeddingModel()` and `sinaps.embedding()` conforming to `EmbeddingModelV1`.
  - Added runnable example `examples/16-vercel-ai-sdk-adapter.ts` and 13 unit tests in `src/ai-sdk/index.test.ts`.
  - Expanded test suite to 182 passed tests across 18 test suites with 100% pass rate.

## [2.0.1] - 2026-10-15
### Added
- **Ecosystem-Wide KV-Cache & Prompt Caching Unification**:
  - **DeepSeek Provider**: Extracted `prompt_cache_hit_tokens` and `prompt_tokens_details.cached_tokens` into `usage.cachedPromptTokens`, enabling audit of DeepSeek's KV cache discount in metrics.
  - **OpenRouter Provider**: Added multi-strategy cached token extraction supporting `prompt_tokens_details.cached_tokens`, `prompt_cache_hit_tokens`, and calculated tokens from `cache_discount`. Also added extraction of `reasoning_content` in both `formatResponse` and streaming delta.
  - **Gemini Provider**: Standardized `usageMetadata.cachedContentTokenCount` to `usage.cachedPromptTokens`.
  - **Groq & Mistral Providers**: Extracted `prompt_tokens_details.cached_tokens` into `usage.cachedPromptTokens`.
- **Streaming Error Resilience & Circuit Breaker Hardening**:
  - Implemented mid-stream error trapping inside the async generator in `CircuitBreaker.ts`. Mid-stream connection resets and network drops now accurately trigger `recordFailure` and trip the circuit breaker if the failure threshold is reached.
  - Corrected `recordSuccess` timing for streaming so that success is registered upon full stream delivery rather than prematurely on the first chunk.
  - Added client-side abort protection: downstream cancellation via `AbortController` (`AbortError` or `request.signal.aborted`) is gracefully handled and exempted from penalizing provider reliability in the Circuit Breaker.
- **Streaming Telemetry & TTFT (Time To First Token) Analytics**:
  - Intercepted streaming responses in `Router.ts` to accumulate token usage, cached tokens, and compute real-time TTFT and total stream duration.
  - Added `onStreamSuccess?: (provider: Provider, ttftMs: number, totalLatencyMs: number) => void` hook to `SinapsEventHooks`.
  - Added `usage` field to `UnifiedApiStreamChunk` and enabled `stream_options: { include_usage: true }` / stream usage parsing across OpenAI, Groq, Anthropic, Gemini, and OpenRouter.
- **Universal Multi-Modal Content Support (`ContentPart[]`)**:
  - Enhanced `ChatMessage.content` to support both traditional `string` and structured multi-modal `ContentPart[]` (`TextContentPart`, `ImageUrlContentPart`, `InputAudioContentPart`).
  - **Anthropic Provider**: Automatically translates `image_url` parts to native Anthropic content blocks, converting base64 data URLs (`data:image/...;base64,...`) into base64 image sources and external links into URL image sources.
  - **Gemini Provider**: Formats `ContentPart[]` into Google AI `parts`, mapping base64 images and audio to `inlineData` and URLs to `fileData`.
  - **Router Cost Estimation**: Updated `estimateRequestCost` to parse `ContentPart[]`, calculating token costs from text parts while gracefully supporting multimodal payloads.
- **Hierarchical Model-Level Fallback Engine**:
  - Implemented multi-tier hierarchical resilience: attempts candidate model fallbacks within the active provider before escalating to provider-level failover.
  - Configurable across 3 levels: request-level (`request.fallbackModels`), provider-level (`ProviderConfig.fallbackModels`), and client-level (`SinapsClientOptions.fallbackModels`).
  - Added `onModelFallback?: (error: Error, provider: Provider, fromModel: string, toModel: string) => void` observability hook to monitor model downgrades in real time.
  - Fast-failover protection: detects 401 Unauthorized / authentication failures and halts further model attempts on the compromised provider, failing over immediately.
  - Circuit Breaker alignment: successful fallback models record success and preserve provider health.
- **Zero-Dependency Semantic In-Process Response Caching**:
  - Implemented high-performance in-process vector similarity search via pure TypeScript cosine similarity (`cosineSimilarity` and `extractPromptText`) with zero runtime dependencies.
  - Added `semantic: SemanticCacheOptions | boolean` configuration to `CacheOptions`, with customizable `similarityThreshold` (default: 0.90), `embeddingModel`, `maxEntries` (default: 1000), and `customEmbed` function.
  - Sub-millisecond similarity scoring: queries are evaluated in-memory against active semantic cache vectors, returning cached responses for semantically equivalent queries phrased differently.
  - Added `onSemanticCacheHit?: (request: UnifiedApiRequest, cachedResponse: UnifiedApiResponse, similarity: number) => void` hook to inspect real-time similarity percentages on semantic cache hits.
  - Integrated with `router.clearCache()` to simultaneously flush both exact hash key storage and semantic vector indices.
- **Concurrent In-Process Batch Processing Engine (`client.batch`)**:
  - Implemented high-throughput, zero-dependency async worker pool in `BatchExecutor.ts` with configurable `concurrency` (default: 4), live `onProgress` callbacks, and `AbortSignal` cancellation support.
  - Added fail-soft settled mode (`stopOnError: false`, default) and fail-fast mode (`stopOnError: true`, throwing typed `BatchExecutionError`).
  - Integrated into `SinapsClient.batch`:
    - `client.batch.chat(requests, options)`: Concurrent execution of bulk chat completions across router failover, circuit breakers, and semantic cache.
    - `client.batch.embeddings(requests, options)`: Concurrent execution of bulk text embeddings.
    - `client.batch.create(items, handler, options)`: Generic concurrency executor for custom async tasks.
  - Added runnable example `examples/15-concurrent-batch-processing.ts` and test suite in `src/core/BatchExecutor.test.ts`.
- **Test Suite Expansion**: Added unit tests verifying mid-stream failure, abort exemptions, streaming token accumulation, TTFT hooks, multi-modal formatting, hierarchical model-level fallbacks, semantic cosine caching, and batch execution, expanding test coverage to 169 tests across 17 test suites with 100% pass rate.

## [2.0.0] - 2026-10-13 — Superintelligence Edition
### Added
- **Groq Cloud LPU Integration Hardening**:
  - Full alignment with Groq Cloud API specifications (`https://console.groq.com/docs/overview`).
  - Support for Groq high-speed LPU models: `llama-3.3-70b-versatile`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b`, and `llama-3.1-8b-instant`.
  - Human-readable duration rate-limit header parsing in `src/utils/rateLimit.ts` (`parseDurationMs`) supporting formats like `7.66s`, `2m59.56s`, `1h20m`, and `150ms` (extracting `x-ratelimit-reset-tokens` and `x-ratelimit-reset-requests`).
  - Automatic parameter sanitization: stripped unsupported `messages[].name` (preventing Groq 400 Bad Request errors) and clamped `temperature: 0` to `1e-8`.
  - Reasoning support via `reasoning_format: 'parsed'` and extraction of both `message.reasoning` and `<think>` tags into `message.reasoning_content`.
  - Added `examples/12-groq-lightning-fast-reasoning.ts` with 12 comprehensive unit tests.
- **Universal Frontier Reasoning Engine**:
  - Standardized cross-provider chain-of-thought and thinking budgets across all frontier AI models:
    - **Anthropic Claude 3.7 Sonnet**: Supported `thinkingBudget`, configuring `thinking = { type: 'enabled', budget_tokens }`, enforcing `temperature: 1.0`, allocating `max_tokens > budget_tokens`, and streaming `thinking_delta` into `delta.reasoning_content`.
    - **OpenAI o1 / o3 / o3-mini / o4**: Added `reasoningEffort: 'low' | 'medium' | 'high'`, mapping to `reasoning_effort` and `max_completion_tokens` (with automatic temperature omission).
    - **DeepSeek R1 & Groq**: Unified extraction into `message.reasoning_content`.
    - **Google Gemini 2.0 / 2.5 / 3.x Flash Thinking**: Mapped to native `thinkingConfig`.
- **Latency-Based Dynamic Routing Strategy (`lowest-latency`)**:
  - Added `'lowest-latency'` routing mode to `RouterStrategy`.
  - Dynamically routes requests to the fastest provider based on running average response latency.
  - Intelligent probe mechanism prioritizing unprobed providers on startup to discover baseline latencies before routing based on moving averages.
  - Seamless fallback to second-fastest provider if the fastest provider fails or trips its circuit breaker.
- **KV-Cache & Prompt Caching Optimization Analytics**:
  - Tracking of `cachedPromptTokens` across providers: Anthropic (`cache_read_input_tokens`), OpenAI (`prompt_tokens_details.cached_tokens`), and Gemini.
  - Extended in-process telemetry: `totalCachedPromptTokens` in `SinapsMetrics` and `cachedPromptTokens` in `ProviderMetricEntry`, enabling teams to audit 70-90% cloud token cost savings from prompt caching.
- **Examples & Test Suite**:
  - Added `examples/13-superintelligence-latency-and-reasoning.ts` demonstrating multi-provider thinking budgets, lowest-latency routing, and KV-cache analytics.
  - Expanded test suite to 134 tests across 15 test suites with 100% pass rate.
  - Clean Biome lint validation and production dual ESM/CJS build.

## [1.7.0] - 2026-10-12
### Added
- **OpenRouter Free Tier Support (`createOpenRouterFreeProvider`)**:
  - Full integration with OpenRouter's Free Models catalog (`https://openrouter.ai/models?variant=free`).
  - Automatic zero-cost token accounting (`costPer1kTokens: 0`, `promptCostPer1k: 0`, `completionCostPer1k: 0`).
  - Meta-router default model `openrouter/free` and native fallback model chains via `fallbackModels` payload array parameter.
  - Attribution headers for OpenRouter leaderboard ranking (`siteUrl` mapped to `HTTP-Referer`, `siteName` mapped to `X-Title`).
  - Dynamic model discovery method `OpenRouterProvider.fetchFreeModels()` directly querying `/models` API.
  - Helper functions and constants: `createOpenRouterFreeProvider()`, `isOpenRouterFreeModel()`, `OPENROUTER_FREE_MODELS`.
  - Added runnable example `examples/10-openrouter-free-tier.ts`.
- **Google Gemini 2.5 & 3.x Models Integration (`GEMINI_MODELS`)**:
  - Official model catalog alignment with Google AI Developer documentation (`https://ai.google.dev/gemini-api/docs/models?hl=id`): `gemini-2.5-flash`, `gemini-2.5-flash-lite`, `gemini-2.5-pro`, `gemini-3.8-flash`, `gemini-flash-latest`, `gemini-pro-latest`, `gemini-embedding-001`, `gemini-embedding-2`.
  - Intelligent default model resolution upgraded to `gemini-2.5-flash`.
  - Extended thinking / reasoning support (`thinkingBudget`) mapped to Gemini's `generationConfig.thinkingConfig`.
  - Automatic candidate thought extraction (`thought: true`) mapped directly into `message.reasoning_content`.
  - Custom safety threshold filtering (`safetySettings` / `GeminiSafetySetting[]`).
  - Matryoshka Representation Learning (MRL) embeddings support with dynamic dimensionality reduction (`dimensions` mapped to `outputDimensionality`).
  - Rate limit header extraction (`parseRateLimitHeaders`) for proactive throttling.
  - Live model discovery method `GeminiProvider.fetchAvailableModels()`.
  - Added runnable example `examples/11-gemini-models-and-thinking.ts`.
- **Test Suite Expansion**: Total tests increased from 108 to 119 across 15 test suites with 100% pass rate.

## [1.6.0] - 2026-10-12
### Added
- **Native Mistral AI Provider (`MistralProvider`)**: First-class support for Mistral AI models (`mistral-large-latest`, `codestral-latest`, `mistral-embed`) including chat completions, SSE streaming, tool calling, JSON schema enforcement, and rate limit extraction.
- **Gemini Embeddings (`GeminiProvider.generateEmbedding`)**: Direct support for Google Gemini embedding models (`text-embedding-004`) for single strings and batch string arrays (`embedContent` & `batchEmbedContents`).
- **Circuit Breaker Inspection & Reset APIs**: Added `client.getCircuitBreakerStatus()` returning detailed state (`CLOSED`, `OPEN`, `HALF_OPEN`), failure counts, and successes for each configured provider. Added `client.resetCircuitBreaker(providerId?)` for manual/programmatic circuit recovery.
- **In-Process Cache Control (`client.clearCache()`)**: Added `clearCache()` to programmatically purge all in-memory completion and embedding cached entries on demand.
- **Root `.gitignore`**: Standardized exclusion for `node_modules`, `dist`, `.env*`, and coverage artifacts.
- Added comprehensive unit test suites for MistralProvider, Gemini embeddings, and Circuit Breaker status APIs (108/108 tests passing).
- Added runnable example `examples/09-circuit-breaker-and-mistral.ts`.

## [1.5.0] - 2026-10-06
### Added
- **Dual-Token Pricing & Weighted Routing**: Added separate `promptCostPer1k` and `completionCostPer1k` configuration across all providers. The `lowest-cost` strategy now calculates dynamic weighted prompt/completion costs per query.
- **Adaptive Rate-Limit Headers & Proactive Throttling**: Universal parser `parseRateLimitHeaders` extracting `x-ratelimit-*`, `anthropic-ratelimit-*`, and `retry-after`. Proactively throttles exhausted providers before sending HTTP requests, preventing 429 errors.
- **In-Process Gateway Telemetry (`client.getMetrics()`)**: Real-time cumulative tracking for total requests, cache hits, token usage (prompt/completion), estimated USD spend, and per-provider latency/success/failure metrics.
- **Event Hook**: Added `onRateLimitWarning(provider, rateLimit)` to `SinapsEventHooks`.
- Added comprehensive unit test suite `MetricsAndRateLimit.test.ts` (98/98 tests passing).
- Added `examples/08-metrics-and-rate-limiting.ts`.
### Added
- **Unified Embeddings Control Plane**: Added `client.embeddings.create({ model, input })` with automatic multi-provider failover, load balancing, circuit breaker protection, and retries.
- **In-Memory Embedding Caching**: Exact input hash caching for embeddings to eliminate duplicate API costs and achieve sub-millisecond retrieval.
- **Provider Embedding Implementations**: Implemented `generateEmbedding` in `OpenAiProvider` and `OllamaProvider`.
- **Event Hook**: Added `onEmbeddingSuccess` event hook to `SinapsEventHooks`.
- Added comprehensive unit test suite `Embeddings.test.ts` (90/90 tests passing).
- Added `examples/07-embeddings-failover.ts`.

## [1.3.0] - 2026-10-06
### Added
- **Native DeepSeek Provider**: Added `DeepSeekProvider` supporting `deepseek-chat` (V3) and `deepseek-reasoner` (R1).
- **Reasoning Tokens Support**: Integrated `reasoning_content` across `ChatMessage`, `UnifiedApiResponse`, and streaming `UnifiedApiStreamChunk` for chain-of-thought models.
- **Native Ollama Provider**: Added first-class `OllamaProvider` for zero-configuration local models (Llama 3.2, Qwen 2.5, DeepSeek-R1-Distill, Mistral) with optional `apiKey` and automatic token usage resolution.
- Added comprehensive unit tests for `DeepSeekProvider` and `OllamaProvider` (81/81 total unit tests passing).
- Added `examples/06-deepseek-reasoner.ts` showcasing reasoning tokens and chain-of-thought workflows.

## [1.2.0] - 2026-10-06
### Added
- **Edge Runtime Certification**: 100% universal Web Standards execution certified for Cloudflare Workers, Bun, Deno, and Vercel Edge.
- Added `workerd` and `edge-light` export conditions in `package.json`.
- Added `autoSweep` configuration to `InMemoryStorage` for serverless and edge environments.
- Added Edge Runtime test suite (`EdgeRuntime.test.ts`) and Cloudflare Workers example (`examples/05-edge-cloudflare-worker.ts`).
- Added comprehensive unit tests for `tools`, `toolChoice`, and `responseFormat` across OpenAI, Groq, OpenRouter, and `SinapsClient`.

### Fixed
- Replaced Node-specific `NodeJS.Timeout` signatures with universal `ReturnType<typeof setTimeout>`.
- Safeguarded `unref()` handling in `InMemoryStorage` to avoid failures in non-Node runtimes.

## [1.0.0] - 2026-09-29
### Added
- Complete AI Gateway package with Providers (OpenAI, Anthropic, Gemini, Groq, OpenRouter).
- Advanced Circuit Breaker and Router functionality for fallback and load balancing.
- Extensible state storage architecture with `InMemoryStorage`.
- SSE Streaming capabilities for chunked AI generation.

### Fixed
- Fixed minor formatting warnings (Biome).
- Resolved unused imports and missing implicit type annotations.
- Eradicated all blocking tech debt from previous iteratives (Strict `any` type removal across all core and provider files).
- Fixed `useYield` and strict `NodeJS.Timeout` usage for intervals across core components.
