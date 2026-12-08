# 💡 SinapsAI Examples

This folder contains plug-and-play runnable code examples.

## Running Examples Locally

You can run any example directly with `tsx` (TypeScript Execute) without building:

```bash
# 1. Multi-provider failover simulation
npx tsx examples/01-failover-quickstart.ts

# 2. Real-time streaming (SSE)
OPENAI_API_KEY="your-key" npx tsx examples/02-streaming-sse.ts

# 3. Round-Robin load balancing across multiple keys
npx tsx examples/03-load-balancing.ts

# 4. Custom local provider (Ollama)
npx tsx examples/04-custom-provider-ollama.ts

# 5. Cloudflare Workers / Edge Runtime
# See examples/05-edge-cloudflare-worker.ts

# 6. DeepSeek & Reasoning models (deepseek-reasoner / R1)
DEEPSEEK_API_KEY="your-key" npx tsx examples/06-deepseek-reasoner.ts

# 7. Unified Embeddings with Automatic Failover & Caching
npx tsx examples/07-embeddings-failover.ts

# 8. Dual-Pricing, Proactive Throttling & In-Process Metrics
npx tsx examples/08-metrics-and-rate-limiting.ts

# 9. Mistral AI, Gemini Embeddings & Circuit Breaker Control
npx tsx examples/09-circuit-breaker-and-mistral.ts

# 10. OpenRouter Free Tier & Zero-Cost Routing (variant=free)
OPENROUTER_API_KEY="your-key" npx tsx examples/10-openrouter-free-tier.ts

# 11. Google Gemini 2.5 / 3.x Models, Extended Thinking & MRL Embeddings
GEMINI_API_KEY="your-key" npx tsx examples/11-gemini-models-and-thinking.ts

# 12. Groq LPU Ultra-Fast Inference, Reasoning Models & Duration Rate Limits
GROQ_API_KEY="your-key" npx tsx examples/12-groq-lightning-fast-reasoning.ts

# 13. Superintelligence Edition: Latency-Based Routing, Extended Thinking & KV-Cache
OPENAI_API_KEY="your-key" ANTHROPIC_API_KEY="your-key" npx tsx examples/13-superintelligence-latency-and-reasoning.ts

# 14. Semantic In-Process Response Caching & Hierarchical Fallbacks
npx tsx examples/14-semantic-caching-and-fallbacks.ts

# 15. Concurrent In-Process Batch Processing (client.batch)
npx tsx examples/15-concurrent-batch-processing.ts

# 16. Vercel AI SDK Official Adapter (sinapsai/ai-sdk)
npx tsx examples/16-vercel-ai-sdk-adapter.ts

# 17. Distributed Storage Adapters & In-Process PII Guardrails
npx tsx examples/17-distributed-storage-and-pii-guardrails.ts

# 18. Adaptive & Smart-Hybrid Routing Strategy
npx tsx examples/18-adaptive-smart-hybrid-routing.ts

# 19. Reversible PII Vault & Response De-anonymization
npx tsx examples/19-reversible-pii-vault.ts

# 20. Streaming Tool Call Accumulation & Resilient JSON Extraction
npx tsx examples/20-streaming-tool-accumulator-and-json.ts

# 21. Model Aliases & Gateway Health Probes
npx tsx examples/21-model-aliases-and-health-checks.ts

# 22. Security Guardrails & Prompt Injection Defense
npx tsx examples/22-security-prompt-injection-defense.ts

# 23. Context Compression & FinOps Budget Guardrails
npx tsx examples/23-context-compression-and-budget.ts

# 24. xAI (Grok) & Cohere v2 Providers Integration
npx tsx examples/24-xai-and-cohere-providers.ts

# 25. Hedged Speculative Requests for Tail-Latency (P99) Reduction
npx tsx examples/25-hedged-requests-tail-latency.ts

# 26. In-Process Gateway Rate Limiting & Prometheus/OpenTelemetry Metrics Export
npx tsx examples/26-gateway-rate-limiting-and-metrics-export.ts

# 27. Model Context Protocol (MCP) Tool Bridge & Autonomous Agent Loop
npx tsx examples/27-mcp-tool-bridge-and-agent-loop.ts

# 28. Gemini Agent Booster, Streaming Reversible PII Vault & Streaming Agent Loop
npx tsx examples/28-gemini-agent-booster-and-streaming-agent.ts

# 29. Gemini Context Caching Control Plane & Massively Parallel Agent Loops
npx tsx examples/29-gemini-context-caching-and-parallel-agents.ts

# 30. In-Process Multi-Agent Swarm & Agent-to-Agent (A2A) Handoff Protocol
npx tsx examples/30-multi-agent-swarm-and-a2a-handoff.ts

# 31. Universal LLM Optimization Engine (LLMO: Minification, KV-Cache, Cascading)
npx tsx examples/31-llm-optimization-llmo.ts

# 32. Speculative Multi-Draft Consensus & Supreme AI Judge Arbitration
npx tsx examples/32-speculative-consensus-and-arbitration.ts

# 33. Episodic Vector Memory & Multi-Tenant Context Injection
npx tsx examples/33-episodic-memory-and-context-injection.ts

# 34. In-Process Hybrid RAG (Okapi BM25 + Vector Cosine + RRF)
npx tsx examples/34-hybrid-rag-bm25-and-vector.ts

# 35. Real-Time Multimodal Voice & WebSocket Client (OpenAI Realtime & Gemini Live)
npx tsx examples/35-realtime-voice-and-websocket.ts

# 36. Zero-Dependency Schema Builder (s) & Type-Safe Tools
npx tsx examples/36-schema-builder-and-type-safe-tools.ts

# 37. In-Process Knowledge Graph & GraphRAG Multi-Hop Retrieval
npx tsx examples/37-in-process-graph-rag.ts

# 38. Durable Agent Workflows with Checkpoints & HITL Suspension
npx tsx examples/38-durable-agent-workflows.ts

# 39. In-Process LLM Evals, Claim Faithfulness & Toxicity Auditing
npx tsx examples/39-llm-evals-and-faithfulness.ts

# 40. Cognitive Brain (Tri-Memory Fusion) & Parallel Swarm Map-Reduce
npx tsx examples/40-cognitive-brain-and-parallel-swarm.ts

# 41. Universal External MCP Client Ingestion & Autonomous Drift Healer
npx tsx examples/41-mcp-client-ingestion-and-drift-healer.ts

# 42. OpenTelemetry GenAI Semantic Conventions v1.30+ Tracing & Confidence Cascading
npx tsx examples/42-opentelemetry-genai-tracing-and-confidence-cascading.ts

# 43. AWS Bedrock (SigV4 Converse API) & Azure OpenAI Service
npx tsx examples/43-aws-bedrock-and-azure-openai.ts

# 44. Steganography Firewall 2.0 & Parallel Swarm Context Deep-Merge
npx tsx examples/44-steganography-firewall-and-parallel-merge.ts

# 45. Actor-Critic Consensus Swarm Loop & Streaming Durable Workflows
npx tsx examples/45-actor-critic-consensus-swarm.ts

# 46. Semantic Prompt Router (<0.5ms) & Synthetic Dataset Distiller (DPO & SFT)
npx tsx examples/46-semantic-router-and-dataset-distiller.ts

# 47. Clustered Semantic Cache, Swarm Tournament Consensus & KV-Cache Prefix Pinning
npx tsx examples/47-clustered-cache-tournament-and-prefix-pinning.ts

# 48. Multimodal Vision Optimizer, Speculative Stream Verifier & Agent Personas
npx tsx examples/48-vision-optimizer-speculative-stream-and-personas.ts

# 49. Late-2026 Frontier LLM Control Plane & Multi-Tier Matrix
npx tsx examples/49-frontier-llm-2026-control-plane.ts

# 50. Alibaba Qwen Provider with QwQ Reasoning & Multimodal VL
npx tsx examples/50-qwen-provider-and-reasoning.ts

# 51. Moonshot AI (Kimi K2 Thinking) & Zhipu AI (GLM-4.5) Multi-Provider Gateway
npx tsx examples/51-moonshot-kimi-and-zhipu-glm.ts

# 52. Multi-Tenant Virtual API Key Manager (ACLs, Budgets, RPM/TPM & Rotation)
npx tsx examples/52-multi-tenant-virtual-keys.ts

# 53. SinapsAI v4.0 — Modular Subpaths, Self-Healing Structured Outputs & Full MCP 2025-06-18
npx tsx examples/53-v4-structured-mcp-resources-and-subpaths.ts
```



