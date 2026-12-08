/**
 * SinapsAI - In-Process AI Gateway & Control Plane
 *
 * @author Roedy Rustam <roedyrustam.id@gmail.com>
 * @copyright 2026 Roedy Rustam
 * @license MIT
 */

import { GeminiProvider } from '../providers/GeminiProvider.js';
import type { Provider } from '../providers/Provider.js';
import type {
  AgentStreamEvent,
  ApiUsage,
  BatchOptions,
  BatchResult,
  BudgetOptions,
  CachedContentInfo,
  ChatMessage,
  CircuitBreakerStatus,
  ContextCacheEligibility,
  CreateCachedContentOptions,
  CreateChatCompletionRequest,
  CreateChatCompletionRequestNonStreaming,
  CreateChatCompletionRequestStreaming,
  CreateEmbeddingRequest,
  CreateEmbeddingResponse,
  GatewayHealthReport,
  GatewayRateLimitOptions,
  GroundingMetadata,
  HealthCheckOptions,
  OtelExportOptions,
  OtelResourceMetrics,
  PrometheusExportOptions,
  RunWithToolsOptions,
  RunWithToolsResult,
  RunWithToolsStep,
  RunWithToolsStreamOptions,
  SecurityGuardrailsOptions,
  SinapsEventHooks,
  SinapsMetrics,
  ToolCall,
  UnifiedApiRequest,
  UnifiedApiResponse,
  UnifiedApiStreamChunk,
} from '../types/index.js';
import {
  jsonSchema,
  SchemaValidationError,
  validateSchema,
} from '../utils/schema.js';
import {
  accumulateStream,
  type StreamAccumulatorOptions,
} from '../utils/streamAccumulator.js';
import {
  extractJsonFromText,
  tryExtractJson,
  tryParsePartialJson,
} from '../utils/structuredOutput.js';
import {
  exportOtelTraces,
  type GenAiSpan,
  generateSpanId,
  generateTraceId,
  type OtelTraceExportOptions,
  type OtelTracePayload,
  toOtelTracePayload,
} from '../utils/tracingExporter.js';
import {
  type AgentPersona,
  AgentPersonaRegistry,
} from './AgentPersonaRegistry.js';
import { AgentSwarm, type AgentSwarmOptions } from './AgentSwarm.js';
import { executeBatch } from './BatchExecutor.js';
import { CanaryProber, type CanaryProberOptions } from './CanaryProber.js';
import {
  CircuitBreaker,
  type CircuitBreakerOptions,
} from './CircuitBreaker.js';
import {
  ClusteredSemanticCache,
  type ClusteredSemanticCacheOptions,
} from './ClusteredSemanticCache.js';
import {
  CognitiveBrain,
  type CognitiveBrainOptions,
} from './CognitiveBrain.js';
import {
  ConsensusEngine,
  type ConsensusOptions,
  type ConsensusResult,
} from './ConsensusEngine.js';
import {
  type ContextCompressionOptions,
  ContextCompressor,
} from './ContextCompressor.js';
import {
  DashboardServer,
  type DashboardServerOptions,
} from './DashboardServer.js';
import {
  DatasetDistiller,
  type DatasetDistillerOptions,
} from './DatasetDistiller.js';
import {
  DurableWorkflowEngine,
  type DurableWorkflowOptions,
} from './DurableWorkflow.js';
import {
  EpisodicMemory,
  type EpisodicMemoryOptions,
} from './EpisodicMemory.js';
import {
  FaithfulnessSentinel,
  type FaithfulnessSentinelOptions,
  type GroundingVerificationResult,
  type GroundingVerifiedRequest,
} from './FaithfulnessSentinel.js';
import { FrontierModelRegistry } from './FrontierModelRegistry.js';
import { GeminiAgentBooster } from './GeminiAgentBooster.js';
import type { HedgedExecutor, HedgingOptions } from './HedgedExecutor.js';
import { HybridRagEngine, type HybridRagOptions } from './HybridRag.js';
import { InMemoryStorage } from './InMemoryStorage.js';
import {
  KnowledgeGraph,
  type KnowledgeGraphOptions,
} from './KnowledgeGraph.js';
import {
  KvCacheOptimizer,
  type KvPartitionOptions,
} from './KvCacheOptimizer.js';
import { LlmEvals, type LlmEvalsOptions } from './LlmEvals.js';
import {
  type LlmOptimizationOptions,
  type LlmOptimizationResult,
  LlmOptimizer,
  type LlmRequestOptimizationOptions,
} from './LlmOptimizer.js';
import { McpToolBridge } from './McpBridge.js';
import { PIIGuardrails, type PIIGuardrailsOptions } from './PIIGuardrails.js';
import { GatewayRateLimitError, GatewayRateLimiter } from './RateLimiter.js';
import { RealtimeClient } from './RealtimeClient.js';
import { type CacheOptions, Router, type RouterStrategy } from './Router.js';
import {
  SecurityGuardrailError,
  SecurityGuardrails,
} from './SecurityGuardrails.js';
import { SemanticRouter, type SemanticRouterConfig } from './SemanticRouter.js';
import {
  type SpeculativeStreamOptions,
  SpeculativeStreamVerifier,
} from './SpeculativeStreamVerifier.js';
import type { StateStorage } from './StateStorage.js';
import { VirtualKeyError, VirtualKeyManager } from './VirtualKeyManager.js';
import {
  VisionOptimizer,
  type VisionOptimizerOptions,
} from './VisionOptimizer.js';

export interface ExtendedPIIGuardrailsOptions extends PIIGuardrailsOptions {
  /**
   * When true, applies reversible tokenization to outgoing messages and
   * automatically restores the original PII values into the non-streaming LLM response.
   * Default: false
   */
  reversible?: boolean;
}

export interface SinapsClientOptions {
  providers: Provider[];
  strategy?: RouterStrategy;
  storage?: StateStorage;
  circuitBreaker?: CircuitBreakerOptions;
  hooks?: SinapsEventHooks;
  fallbackModels?: string[];
  retries?: number;
  retryDelayMs?: number;
  cache?: CacheOptions;
  /**
   * Optional budget options to cap maximum cost (USD) or cumulative tokens,
   * triggering an error or warning callback when exceeded.
   */
  budget?: BudgetOptions;
  /**
   * Optional PII guardrails configuration.
   * When enabled, automatically redacts or tokenizes personally identifiable information
   * (email, phone, credit card, SSN, IP) from all outgoing messages before
   * they are sent to LLM providers.
   */
  piiGuardrails?: ExtendedPIIGuardrailsOptions | boolean;
  /**
   * Optional security guardrails to defend against prompt injection, jailbreaks,
   * system role hijacking, and secret exfiltration.
   */
  securityGuardrails?: SecurityGuardrailsOptions | boolean;
  /**
   * Optional dictionary of model aliases (e.g. { 'fast': 'gpt-4o-mini', 'smart': 'claude-3-7-sonnet' }).
   * Allows incoming requests to specify friendly virtual alias names which get resolved automatically.
   */
  modelAliases?: Record<string, string>;
  /**
   * Optional context compression options to truncate conversation turns
   * (sliding-window or middle-out) when prompt messages exceed maxPromptTokens.
   */
  contextCompression?: ContextCompressionOptions;
  /**
   * Optional speculative hedged requests configuration to eliminate P99 tail latency.
   * Automatically fires backup requests after delayMs if primary provider has not responded yet.
   */
  hedging?: HedgingOptions;
  /**
   * Optional in-process gateway rate limiting configuration.
   * Enforces Requests Per Minute (RPM) and Tokens Per Minute (TPM)
   * globally, per-user, per-model, or per-provider using a sliding-window counter.
   */
  rateLimiting?: GatewayRateLimitOptions | boolean;
  /**
   * Optional Model Context Protocol (MCP) tool bridge.
   * If provided, client.mcp will use this bridge; otherwise a default in-process bridge is created.
   */
  mcpBridge?: McpToolBridge;
  /**
   * Optional LLM Optimization (LLMO) pipeline configuration.
   * Enables prompt minification, deterministic KV-cache prefix alignment,
   * automated complexity-based model cascading, and dynamic thinking allocation.
   */
  llmo?: LlmOptimizationOptions | boolean;
  /**
   * Optional episodic long-term vector memory configuration.
   */
  memory?: EpisodicMemoryOptions;
  /**
   * Optional in-process hybrid RAG configuration.
   */
  rag?: HybridRagOptions;
  /**
   * Optional in-process Knowledge Graph & GraphRAG configuration.
   */
  graph?: KnowledgeGraphOptions;
  /**
   * Optional durable agent workflows configuration.
   */
  workflows?: DurableWorkflowOptions;
  /**
   * Optional in-process LLM evals configuration.
   */
  evals?: LlmEvalsOptions;
  /**
   * Optional active canary health probing configuration.
   * Periodically runs non-blocking background probes to detect outages early,
   * opening the circuit breaker before user requests arrive and eliminating P99 tail latency.
   */
  canary?: CanaryProberOptions | boolean;
  /**
   * Optional in-process Web UI metrics & telemetry dashboard configuration.
   * Serves an embedded, zero-dependency dashboard on http://localhost:3140 by default.
   */
  dashboard?: DashboardServerOptions | boolean;
  /**
   * Optional Hallucination & Faithfulness Sentinel configuration.
   * Verifies RAG outputs against context references and guards against hallucinations.
   */
  sentinel?: FaithfulnessSentinelOptions;
  /**
   * Optional unified in-process cognitive brain configuration (Tri-Memory Fusion: Episodic + Graph + RAG).
   */
  brain?: CognitiveBrainOptions;
  /**
   * Optional in-process semantic prompt router configuration.
   * Directs incoming prompts to target models based on centroid similarity.
   */
  semanticRouter?: SemanticRouterConfig | boolean;
  /**
   * Optional in-process synthetic dataset distiller configuration.
   * Captures and sanitizes trajectories and Actor-Critic feedback loops into DPO/SFT JSONL.
   */
  distiller?: DatasetDistillerOptions;
  /**
   * Optional in-process clustered semantic cache configuration.
   * Clusters embeddings into K centroids for sub-0.08ms lookup scaling.
   */
  clusteredCache?: ClusteredSemanticCacheOptions | boolean;
  /**
   * Optional KV-cache prefix pinning & partitioning optimizer.
   * Separates static system instructions, canonicalizes tools, and moves volatile
   * timestamps to the tail to maximize provider prompt caching hit rates.
   */
  kvCache?: KvPartitionOptions | boolean;
  /**
   * Optional multimodal vision token optimizer.
   * Provides binary image header inspection, tile grid token estimation, and auto-downsampling.
   */
  vision?: VisionOptimizerOptions | boolean;
  /**
   * Optional agent persona registry or initial personas list.
   * Manages standardized system personas, ephemeral skills, and drift detection.
   */
  personas?: AgentPersona[] | AgentPersonaRegistry;
}

export class SinapsClient {
  private router: Router;
  private storage: StateStorage;
  public readonly guardrails?: PIIGuardrails;
  public readonly securityGuardrails?: SecurityGuardrails;
  public readonly contextCompressor?: ContextCompressor;
  public readonly hedgedExecutor?: HedgedExecutor;
  public readonly rateLimiter?: GatewayRateLimiter;
  public readonly canary?: CanaryProber;
  public readonly sentinel: FaithfulnessSentinel;
  public dashboard?: DashboardServer;
  public readonly llmo?: LlmOptimizer;
  public readonly mcp: McpToolBridge;
  public readonly memory: EpisodicMemory;
  public readonly rag: HybridRagEngine;
  public readonly graph: KnowledgeGraph;
  public readonly workflows: DurableWorkflowEngine;
  public readonly evals: LlmEvals;
  public readonly brain: CognitiveBrain;
  public readonly semanticRouter: SemanticRouter;
  public readonly distiller: DatasetDistiller;
  public readonly clusteredCache: ClusteredSemanticCache;
  public readonly kvCache: KvCacheOptimizer;
  public readonly vision: VisionOptimizer;
  public readonly personas: AgentPersonaRegistry;
  public readonly virtualKeys: VirtualKeyManager;
  private kvCacheEnabled = false;
  private clusteredCacheEnabled = false;
  private semanticRouterEnabled: boolean;
  private recordedSpans: GenAiSpan[] = [];
  private readonly maxRecordedSpans = 500;
  public readonly realtime = new RealtimeClient();
  public readonly consensus: {
    create: (options: ConsensusOptions) => Promise<ConsensusResult>;
  };
  private isReversiblePII = false;
  private modelAliases = new Map<string, string>();
  private hooks?: SinapsEventHooks;

  public get strategy(): RouterStrategy {
    return this.router.getStrategy();
  }

  public getStrategy(): RouterStrategy {
    return this.router.getStrategy();
  }

  constructor(options: SinapsClientOptions) {
    this.storage = options.storage || new InMemoryStorage();
    this.virtualKeys = new VirtualKeyManager({ storage: this.storage });
    this.hooks = options.hooks;
    this.mcp = options.mcpBridge || new McpToolBridge();
    if (!this.mcp.hasSamplingHandler()) {
      this.mcp.setSamplingHandler(async (samplingReq) => {
        const hintModel =
          samplingReq.modelPreferences?.hints?.find((h) => h.name)?.name ||
          'gemini-3.8-flash';
        const messages: ChatMessage[] = [];
        if (samplingReq.systemPrompt) {
          messages.push({ role: 'system', content: samplingReq.systemPrompt });
        }
        for (const msg of samplingReq.messages) {
          messages.push({
            role: msg.role,
            content:
              msg.content.type === 'text' && msg.content.text
                ? msg.content.text
                : JSON.stringify(msg.content),
          });
        }
        const completion = (await this.chat.completions.create({
          model: hintModel,
          messages,
          maxTokens: samplingReq.maxTokens,
          temperature: samplingReq.temperature,
        })) as UnifiedApiResponse;
        const choice = completion.choices?.[0];
        return {
          role: 'assistant',
          content: {
            type: 'text',
            text: choice?.message?.content || '',
          },
          model: completion.model || hintModel,
          stopReason:
            choice?.finishReason === 'length' ? 'maxTokens' : 'endTurn',
        };
      });
    }

    if (options.modelAliases) {
      for (const [alias, target] of Object.entries(options.modelAliases)) {
        this.modelAliases.set(alias, target);
      }
    }

    // Initialize Gateway Rate Limiter if configured
    if (options.rateLimiting) {
      if (options.rateLimiting === true) {
        this.rateLimiter = new GatewayRateLimiter(this.storage, {
          defaultRule: { requestsPerMinute: 600 },
        });
      } else {
        this.rateLimiter = new GatewayRateLimiter(
          this.storage,
          options.rateLimiting,
        );
      }
    }

    // Initialize Security guardrails if configured
    if (options.securityGuardrails) {
      if (options.securityGuardrails === true) {
        this.securityGuardrails = new SecurityGuardrails();
      } else {
        this.securityGuardrails = new SecurityGuardrails(
          options.securityGuardrails,
        );
      }
    }

    // Initialize PII guardrails if configured
    if (options.piiGuardrails) {
      if (options.piiGuardrails === true) {
        this.guardrails = new PIIGuardrails();
      } else {
        this.guardrails = new PIIGuardrails(options.piiGuardrails);
        this.isReversiblePII = options.piiGuardrails.reversible === true;
      }
    }

    // Initialize Context Compressor if configured
    if (options.contextCompression) {
      this.contextCompressor = new ContextCompressor(
        options.contextCompression,
      );
    }

    // Initialize LLM Optimizer (LLMO) if configured
    if (options.llmo) {
      if (options.llmo === true) {
        this.llmo = new LlmOptimizer();
      } else {
        this.llmo = new LlmOptimizer(options.llmo);
      }
    }

    // Initialize In-Process Episodic Vector Memory
    this.memory = new EpisodicMemory({
      storage: this.storage,
      ...options.memory,
    });

    // Initialize In-Process Hybrid RAG Engine
    this.rag = new HybridRagEngine(options.rag);

    // Initialize In-Process Knowledge Graph & GraphRAG
    this.graph = new KnowledgeGraph(options.graph);

    // Initialize Durable Workflows Engine
    this.workflows = new DurableWorkflowEngine({
      storage: this.storage,
      ...options.workflows,
    });

    // Initialize In-Process LLM Evals
    this.evals = new LlmEvals(options.evals);

    // Initialize In-Process Cognitive Brain (Tri-Memory Fusion)
    this.brain = new CognitiveBrain({
      storage: this.storage,
      episodic: options.memory,
      graph: options.graph,
      rag: options.rag,
      ...options.brain,
    });

    // Initialize In-Process Semantic Prompt Router
    const semConfig =
      typeof options.semanticRouter === 'object'
        ? options.semanticRouter
        : undefined;
    this.semanticRouter = new SemanticRouter(semConfig);
    this.semanticRouterEnabled =
      options.semanticRouter === true || semConfig?.enabled === true;

    // Initialize In-Process Synthetic Dataset Distiller
    this.distiller = new DatasetDistiller({
      storage: this.storage,
      piiGuardrails: this.guardrails,
      ...options.distiller,
    });

    // Initialize In-Process Clustered Semantic Cache
    this.clusteredCacheEnabled = Boolean(options.clusteredCache);
    if (typeof options.clusteredCache === 'object') {
      this.clusteredCache = new ClusteredSemanticCache({
        storage: this.storage,
        ...options.clusteredCache,
      });
    } else {
      this.clusteredCache = new ClusteredSemanticCache({
        storage: this.storage,
      });
    }

    // Initialize KV-Cache Prefix Pinning & Partitioning Optimizer
    if (options.kvCache) {
      this.kvCacheEnabled = true;
      this.kvCache = new KvCacheOptimizer(
        typeof options.kvCache === 'object' ? options.kvCache : {},
      );
    } else {
      this.kvCache = new KvCacheOptimizer();
    }

    // Initialize Multimodal Vision Token Optimizer
    if (typeof options.vision === 'object') {
      this.vision = new VisionOptimizer(options.vision);
    } else {
      this.vision = new VisionOptimizer();
    }

    // Initialize Autonomous Agent Persona Registry
    if (options.personas instanceof AgentPersonaRegistry) {
      this.personas = options.personas;
    } else if (Array.isArray(options.personas)) {
      this.personas = new AgentPersonaRegistry(options.personas);
    } else {
      this.personas = new AgentPersonaRegistry();
    }

    // Register built-in live MCP Resources for Frontier Models & KnowledgeGraph
    if (!this.mcp.hasResource('sinaps://models/frontier')) {
      this.mcp.registerResource({
        uri: 'sinaps://models/frontier',
        name: 'SinapsAI Frontier Model Catalog',
        description:
          'Live late-2026 frontier LLM taxonomy, pricing, context windows, and capabilities.',
        mimeType: 'application/json',
        read: () => JSON.stringify(FrontierModelRegistry.list()),
      });
    }
    if (!this.mcp.hasResource('sinaps://knowledge-graph/stats')) {
      this.mcp.registerResource({
        uri: 'sinaps://knowledge-graph/stats',
        name: 'SinapsAI Knowledge Graph Stats',
        description:
          'Live entity and relation counts from the in-process KnowledgeGraph.',
        mimeType: 'application/json',
        read: () =>
          JSON.stringify({
            nodes: this.graph.getAllNodes().length,
            edges: this.graph.getAllEdges().length,
          }),
      });
    }

    // Initialize Speculative Multi-Draft Consensus
    this.consensus = {
      create: async (
        consensusOptions: ConsensusOptions,
      ): Promise<ConsensusResult> => {
        const engine = new ConsensusEngine();
        return engine.execute(this, consensusOptions);
      },
    };
    const cb = new CircuitBreaker(this.storage, {
      ...options.circuitBreaker,
      onCircuitOpen: (providerId: string) => {
        const provider = this.router?.getProviderById(providerId);
        if (provider) {
          options.hooks?.onCircuitOpen?.(provider);
        }
      },
      onCircuitClose: (providerId: string) => {
        const provider = this.router?.getProviderById(providerId);
        if (provider) {
          options.hooks?.onCircuitClose?.(provider);
        }
      },
    });
    this.router = new Router(options.providers, cb, {
      strategy: options.strategy,
      hooks: options.hooks,
      fallbackModels: options.fallbackModels,
      retries: options.retries,
      retryDelayMs: options.retryDelayMs,
      cache: options.cache,
      storage: this.storage,
      budget: options.budget,
      hedging: options.hedging,
    });
    this.hedgedExecutor = this.router.getHedgedExecutor();

    // Initialize Active Canary Probing if configured
    if (options.canary) {
      const canaryOpts =
        typeof options.canary === 'object' ? options.canary : {};
      this.canary = new CanaryProber(
        cb,
        options.providers,
        this.storage,
        canaryOpts,
      );
      this.canary.start();
    }

    // Initialize Faithfulness Sentinel
    this.sentinel = new FaithfulnessSentinel({
      ...options.sentinel,
      client: this,
    });

    // Initialize Dashboard Server if configured
    if (options.dashboard) {
      const dashOpts =
        typeof options.dashboard === 'object' ? options.dashboard : {};
      this.dashboard = new DashboardServer({
        client: this,
        ...dashOpts,
      });
      void this.dashboard.start();
    }
  }

  public readonly chat = {
    completions: {
      create: (async (
        request: CreateChatCompletionRequest,
      ): Promise<UnifiedApiResponse | AsyncIterable<UnifiedApiStreamChunk>> => {
        let messages: ChatMessage[] = request.messages;
        let piiVault: Map<string, string> | undefined;

        // Apply Security Guardrails (prompt injection, jailbreaks, delimiter hijacking)
        if (this.securityGuardrails) {
          const scan = this.securityGuardrails.scanMessages(messages);
          if (!scan.safe) {
            for (const v of scan.violations) {
              this.hooks?.onSecurityViolation?.(v, v.messageIndex);
            }
            if (this.securityGuardrails.action === 'block') {
              throw new SecurityGuardrailError(
                `Prompt rejected due to security violations: ${scan.violations.map((v) => v.category).join(', ')}`,
                scan.violations,
              );
            }
          }
          messages = scan.messages;
        }

        // Apply PII redaction or reversible tokenization if guardrails are enabled
        if (this.guardrails) {
          if (this.isReversiblePII) {
            const tokenized = this.guardrails.tokenizeMessages(messages);
            messages = tokenized.messages;
            piiVault = tokenized.vault;
          } else {
            messages = this.guardrails.redactMessages(messages);
          }
        }

        // Apply context compression if configured
        if (this.contextCompressor) {
          const compressed = this.contextCompressor.compress(messages);
          messages = compressed.messages;
        }

        let tools = request.tools;
        let thinkingBudget = request.thinkingBudget;
        let requestedModel = request.model;

        // Apply Semantic Router classification if enabled or if requestedModel === 'auto'
        if (
          (this.semanticRouterEnabled || requestedModel === 'auto') &&
          this.semanticRouter.getRoutes().length > 0
        ) {
          const match = await this.semanticRouter.classify(messages);
          if (match.matched && match.route) {
            requestedModel = match.route.targetModel;
            this.hooks?.onSemanticRouteMatch?.(match, request);
            if (match.route.systemPromptModifier) {
              messages = [
                { role: 'system', content: match.route.systemPromptModifier },
                ...messages,
              ];
            }
          }
        }

        // Apply Cognitive Brain Tri-Memory Retrieval & Injection if requested
        if (request.useBrain) {
          const lastUserMsg = [...messages]
            .reverse()
            .find((m) => m.role === 'user');
          const lastUserText =
            typeof lastUserMsg?.content === 'string'
              ? lastUserMsg.content
              : Array.isArray(lastUserMsg?.content)
                ? lastUserMsg.content
                    .filter((p) => p.type === 'text')
                    .map((p) => p.text)
                    .join(' ')
                : '';

          if (lastUserText.trim().length > 0) {
            const brainOpts =
              typeof request.useBrain === 'object' ? request.useBrain : {};
            const brainCtx = await this.brain.retrieveContext({
              query: lastUserText,
              ...brainOpts,
            });
            messages = this.brain.injectIntoMessages(messages, brainCtx);
          }
        }

        // Apply LLM Optimization (LLMO) if configured
        if (this.llmo) {
          const opt = this.llmo.optimize(
            {
              model: this.resolveModel(request.model),
              messages,
              tools,
              thinkingBudget,
            },
            request.llmo,
          );
          messages = opt.messages;
          tools = opt.tools;
          thinkingBudget = opt.thinkingBudget;
          if (opt.cascadeModel) {
            requestedModel = opt.cascadeModel;
          }
        }

        // Apply KV-Cache Prefix Pinning & Partitioning if requested or configured
        if (request.pinKvCache || this.kvCacheEnabled) {
          const partitioned = this.kvCache.partition(messages, tools);
          messages = partitioned.messages;
          if (partitioned.tools) {
            tools = partitioned.tools;
          }
          this.hooks?.onKvCachePartition?.(partitioned, request);
        }

        // Apply Multimodal Vision token optimization if messages contain image parts
        if (request.optimizeVision ?? true) {
          messages = messages.map((m) => {
            if (Array.isArray(m.content)) {
              const opt = this.vision.optimizeContentParts(
                m.content,
                this.resolveModel(requestedModel),
              );
              if (opt.optimizedCount > 0) {
                this.hooks?.onVisionOptimized?.(opt, request);
              }
              return { ...m, content: opt.parts };
            }
            return m;
          });
        }

        const resolvedModel = this.resolveModel(requestedModel);

        // Enforce in-process Virtual API Key ACLs, budgets, and RPM/TPM limits if supplied
        let activeVirtualKeyId: string | undefined;
        if (request.virtualKey) {
          const vkAuth = await this.virtualKeys.authorizeRequest(
            request.virtualKey,
            { model: resolvedModel },
          );
          if (!vkAuth.allowed) {
            throw new VirtualKeyError(
              vkAuth.reason || 'Unauthorized: Invalid Virtual API Key',
              vkAuth.statusCode as 401 | 402 | 403 | 429,
              vkAuth.keyId,
              vkAuth.tenantId,
            );
          }
          activeVirtualKeyId = vkAuth.keyId;
        }

        const fullReq: UnifiedApiRequest = {
          model: resolvedModel,
          messages,
          temperature: request.temperature,
          maxTokens: request.maxTokens,
          stream: request.stream,
          signal: request.signal,
          tools,
          toolChoice: request.toolChoice,
          responseFormat: request.responseFormat,
          fallbackModels: request.fallbackModels,
          thinkingBudget,
          thinkingLevel: request.thinkingLevel,
          includeThoughts: request.includeThoughts,
          reasoningEffort: request.reasoningEffort,
          cachedContent: request.cachedContent,
          googleSearch: request.googleSearch,
          webSearch: request.webSearch,
          codeExecution: request.codeExecution,
          verbosity: request.verbosity,
          serviceTier: request.serviceTier,
          previousResponseId: request.previousResponseId,
          promptCacheTtl: request.promptCacheTtl,
          user: request.user,
          llmo: request.llmo,
        };

        const startTimeMs = Date.now();
        let estimatedTokens = 0;
        let candidateProviderId: string | undefined;
        let res:
          | UnifiedApiResponse
          | AsyncIterable<UnifiedApiStreamChunk>
          | undefined;
        let fromClusteredCache = false;
        let clusterHitMeta:
          | { clusterId: string; similarity: number }
          | undefined;

        if (
          !request.stream &&
          (this.clusteredCacheEnabled || request.useClusteredCache)
        ) {
          const clusterHit = await this.clusteredCache.get(messages, {
            model: resolvedModel,
          });
          if (clusterHit) {
            fromClusteredCache = true;
            clusterHitMeta = {
              clusterId: clusterHit.clusterId,
              similarity: clusterHit.similarity,
            };
            res = clusterHit.value as UnifiedApiResponse;
            this.hooks?.onSemanticCacheHit?.(
              fullReq,
              res,
              clusterHit.similarity,
            );
          }
        }

        if (!fromClusteredCache) {
          if (this.rateLimiter) {
            candidateProviderId =
              this.router.getPrimaryCandidateProviderId(fullReq);
            estimatedTokens = this.rateLimiter.estimateTokens(fullReq);
            const check = await this.rateLimiter.check(fullReq, {
              estimatedTokens,
              providerId: candidateProviderId,
            });
            if (!check.allowed && check.violation) {
              this.hooks?.onGatewayRateLimitWarning?.(check.violation);
              if (this.rateLimiter.action === 'block') {
                throw new GatewayRateLimitError(
                  `Gateway rate limit exceeded: ${check.violation.limitType} limit reached for ${check.violation.key} (${check.violation.current}/${check.violation.limit}). Retry after ${check.violation.retryAfterSec}s.`,
                  check.violation,
                );
              }
            }
          }

          res = await this.router.execute(fullReq);

          const actualTokens = (res as UnifiedApiResponse).usage?.totalTokens;
          if (
            this.rateLimiter &&
            !request.stream &&
            actualTokens !== undefined
          ) {
            await this.rateLimiter.adjustTokens(
              fullReq,
              actualTokens,
              estimatedTokens,
              (res as UnifiedApiResponse).provider || candidateProviderId,
            );
          }

          if (
            !request.stream &&
            (this.clusteredCacheEnabled || request.useClusteredCache) &&
            res &&
            typeof res === 'object' &&
            'choices' in res
          ) {
            await this.clusteredCache.set(messages, res as UnifiedApiResponse, {
              model: resolvedModel,
            });
          }
        }

        if (!res) {
          throw new Error(
            'Gateway execution returned an empty response payload.',
          );
        }

        if (request.stream) {
          let streamResult = res as AsyncIterable<UnifiedApiStreamChunk>;

          // Adjust rate limit tokens upon streaming completion
          if (this.rateLimiter) {
            const limiter = this.rateLimiter;
            const upstream = streamResult;
            streamResult = (async function* () {
              let actualStreamTokens: number | undefined;
              let streamProviderId: string | undefined = candidateProviderId;
              try {
                for await (const chunk of upstream) {
                  if (chunk.provider) {
                    streamProviderId = chunk.provider;
                  }
                  if (chunk.usage) {
                    const calculated =
                      chunk.usage.totalTokens ??
                      (chunk.usage.promptTokens || 0) +
                        (chunk.usage.completionTokens || 0);
                    actualStreamTokens =
                      calculated > 0 ? calculated : undefined;
                  }
                  yield chunk;
                }
              } finally {
                if (actualStreamTokens !== undefined) {
                  await limiter.adjustTokens(
                    fullReq,
                    actualStreamTokens,
                    estimatedTokens,
                    streamProviderId,
                  );
                }
              }
            })();
          }

          // Reversibly restore PII tokens across streaming chunk boundaries
          if (this.guardrails && piiVault && piiVault.size > 0) {
            streamResult = this.guardrails.restoreStream(
              streamResult,
              piiVault,
            );
          }

          if (activeVirtualKeyId) {
            const vkManager = this.virtualKeys;
            const keyId = activeVirtualKeyId;
            const upstreamVk = streamResult;
            streamResult = (async function* () {
              let vkTokens = 0;
              let vkCostUsd = 0;
              try {
                for await (const chunk of upstreamVk) {
                  if (chunk.usage) {
                    vkTokens =
                      chunk.usage.totalTokens ||
                      (chunk.usage.promptTokens || 0) +
                        (chunk.usage.completionTokens || 0);
                    vkCostUsd = FrontierModelRegistry.estimateCost(
                      chunk.model || resolvedModel,
                      chunk.usage,
                    );
                  }
                  yield chunk;
                }
              } finally {
                if (vkCostUsd > 0 || vkTokens > 0) {
                  vkManager.recordSpend(keyId, vkCostUsd, vkTokens);
                }
              }
            })();
          }

          return streamResult;
        }

        let finalResponse = res as UnifiedApiResponse;

        if (
          activeVirtualKeyId &&
          'usage' in finalResponse &&
          finalResponse.usage
        ) {
          const vkCostUsd = FrontierModelRegistry.estimateCost(
            finalResponse.model || resolvedModel,
            finalResponse.usage,
          );
          this.virtualKeys.recordSpend(
            activeVirtualKeyId,
            vkCostUsd,
            finalResponse.usage.totalTokens || 0,
          );
        }

        // Reversibly restore PII values if vault contains tokens
        if (
          this.guardrails &&
          piiVault &&
          piiVault.size > 0 &&
          'choices' in finalResponse
        ) {
          finalResponse = this.guardrails.restoreResponse(
            finalResponse,
            piiVault,
          );
        }

        if ('choices' in finalResponse) {
          const endTimeMs = Date.now();
          const rAny = finalResponse as unknown as Record<string, unknown>;

          this.recordSpan({
            name: `chat ${finalResponse.model || fullReq.model}`,
            startTimeMs,
            endTimeMs,
            attributes: {
              'gen_ai.operation.name': 'chat',
              'gen_ai.system':
                finalResponse.provider || candidateProviderId || 'sinapsai',
              'gen_ai.request.model': fullReq.model,
              'gen_ai.response.model': finalResponse.model || fullReq.model,
              'gen_ai.usage.prompt_tokens':
                finalResponse.usage?.promptTokens ?? 0,
              'gen_ai.usage.completion_tokens':
                finalResponse.usage?.completionTokens ?? 0,
              'gen_ai.usage.input_tokens':
                finalResponse.usage?.promptTokens ?? 0,
              'gen_ai.usage.output_tokens':
                finalResponse.usage?.completionTokens ?? 0,
              'gen_ai.usage.total_tokens':
                finalResponse.usage?.totalTokens ?? 0,
              ...(finalResponse.usage?.reasoningTokens !== undefined
                ? {
                    'gen_ai.usage.reasoning_tokens':
                      finalResponse.usage.reasoningTokens,
                  }
                : {}),
              ...(finalResponse.usage?.cachedPromptTokens !== undefined
                ? {
                    'gen_ai.usage.cache_read.input_tokens':
                      finalResponse.usage.cachedPromptTokens,
                  }
                : {}),
              ...(finalResponse.usage?.cacheWriteTokens !== undefined
                ? {
                    'gen_ai.usage.cache_creation.input_tokens':
                      finalResponse.usage.cacheWriteTokens,
                  }
                : {}),
              ...(fromClusteredCache && clusterHitMeta
                ? {
                    'sinapsai.cache.hit': true,
                    'sinapsai.cache.cluster_id': clusterHitMeta.clusterId,
                    'sinapsai.cache.similarity': clusterHitMeta.similarity,
                  }
                : {}),
            },
          });

          if (this.dashboard) {
            this.dashboard.recordRequest({
              id: finalResponse.id || `req_${endTimeMs}`,
              timestamp: endTimeMs,
              model: finalResponse.model || fullReq.model,
              provider:
                finalResponse.provider || candidateProviderId || 'unknown',
              latencyMs: Number(rAny.latencyMs ?? endTimeMs - startTimeMs),
              promptTokens: finalResponse.usage?.promptTokens || 0,
              completionTokens: finalResponse.usage?.completionTokens || 0,
              totalTokens: finalResponse.usage?.totalTokens || 0,
              cached: Boolean(rAny.cached) || fromClusteredCache,
              costUsd: Number(rAny.estimatedCostUsd ?? 0),
              status: 'success',
            });
          }
        }

        return finalResponse;
      }) as {
        (
          request: CreateChatCompletionRequestStreaming,
        ): Promise<AsyncIterable<UnifiedApiStreamChunk>>;
        (
          request: CreateChatCompletionRequestNonStreaming,
        ): Promise<UnifiedApiResponse>;
        (
          request: CreateChatCompletionRequest,
        ): Promise<UnifiedApiResponse | AsyncIterable<UnifiedApiStreamChunk>>;
      },

      /**
       * Accumulates a streaming response into a complete UnifiedApiResponse.
       */
      accumulateStream: async (
        stream: AsyncIterable<UnifiedApiStreamChunk>,
        options?: StreamAccumulatorOptions,
      ): Promise<UnifiedApiResponse> => {
        return accumulateStream(stream, options);
      },

      /**
       * Safely extracts and parses JSON data from a response or text string.
       */
      extractJson: <T = unknown>(
        textOrResponse: string | UnifiedApiResponse,
      ): T => {
        if (typeof textOrResponse === 'string') {
          return extractJsonFromText<T>(textOrResponse);
        }
        const text = textOrResponse.choices?.[0]?.message?.content || '';
        return extractJsonFromText<T>(text);
      },

      /**
       * Safely attempts to extract and parse JSON data, returning null if invalid.
       */
      tryExtractJson: <T = unknown>(
        textOrResponse: string | UnifiedApiResponse,
      ): T | null => {
        if (typeof textOrResponse === 'string') {
          return tryExtractJson<T>(textOrResponse);
        }
        const text = textOrResponse.choices?.[0]?.message?.content || '';
        return tryExtractJson<T>(text);
      },

      /**
       * Creates a non-streaming chat completion and validates the output against any schema
       * (Standard Schema v1, Zod, SinapsAI SchemaNode, or JSON Schema) with strict type-safety
       * and optional targeted self-healing retry loops (`maxRetries`).
       */
      createStructured: async <T = never, TSchema = unknown>(
        request: Omit<
          CreateChatCompletionRequestNonStreaming,
          'responseFormat'
        > & {
          schema: TSchema;
          schemaName?: string;
          schemaDescription?: string;
          strict?: boolean;
          maxRetries?: number;
        },
      ): Promise<{
        data: [T] extends [never]
          ? TSchema extends import('../utils/schema.js').SchemaNode<infer U>
            ? U
            : unknown
          : T;
        response: UnifiedApiResponse;
        attempts: number;
      }> => {
        const {
          schema,
          schemaName = 'structured_output',
          schemaDescription,
          strict,
          maxRetries = 1,
          messages: initialMessages,
          ...restReq
        } = request;

        const format = jsonSchema(schemaName, schema, {
          description: schemaDescription,
          strict,
        });

        type ResolvedData = [T] extends [never]
          ? TSchema extends import('../utils/schema.js').SchemaNode<infer U>
            ? U
            : unknown
          : T;

        const workingMessages: ChatMessage[] = [...initialMessages];
        let lastErrors: string[] = [];
        let lastParsed: unknown = {};

        for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
          const res = (await this.chat.completions.create({
            ...restReq,
            messages: workingMessages,
            stream: false,
            responseFormat: format,
          })) as UnifiedApiResponse;

          const content = res.choices?.[0]?.message?.content || '{}';
          const parsed = tryExtractJson<unknown>(content) ?? {};
          lastParsed = parsed;

          const validation = await validateSchema<ResolvedData>(schema, parsed);
          if (validation.success) {
            return {
              data: validation.data,
              response: res,
              attempts: attempt,
            };
          }

          lastErrors = validation.errors;
          if (attempt <= maxRetries) {
            workingMessages.push({
              role: 'assistant',
              content,
            });
            workingMessages.push({
              role: 'user',
              content: `Your previous response failed JSON schema validation (${lastErrors.join('; ')}). Reply ONLY with valid JSON conforming strictly to the schema.`,
            });
          }
        }

        throw new SchemaValidationError(
          `Structured output validation failed: ${lastErrors.join('; ')}`,
          '',
          lastParsed,
        );
      },

      /**
       * Streams a chat completion with incremental partial JSON parsing and final schema validation.
       */
      streamStructured: <T = never, TSchema = unknown>(
        request: Omit<
          CreateChatCompletionRequestNonStreaming,
          'responseFormat'
        > & {
          schema: TSchema;
          schemaName?: string;
          schemaDescription?: string;
          strict?: boolean;
        },
      ): AsyncGenerator<
        {
          partial: Partial<
            [T] extends [never]
              ? TSchema extends import('../utils/schema.js').SchemaNode<infer U>
                ? U
                : unknown
              : T
          > | null;
          delta: string;
          rawText: string;
          done: boolean;
          data?: [T] extends [never]
            ? TSchema extends import('../utils/schema.js').SchemaNode<infer U>
              ? U
              : unknown
            : T;
          chunk?: UnifiedApiStreamChunk;
        },
        void,
        unknown
      > => {
        const self = this;
        type ResolvedData = [T] extends [never]
          ? TSchema extends import('../utils/schema.js').SchemaNode<infer U>
            ? U
            : unknown
          : T;

        return (async function* () {
          const {
            schema,
            schemaName = 'structured_output',
            schemaDescription,
            strict,
            ...restReq
          } = request;

          const format = jsonSchema(schemaName, schema, {
            description: schemaDescription,
            strict,
          });

          const stream = (await self.chat.completions.create({
            ...restReq,
            stream: true,
            responseFormat: format,
          })) as AsyncIterable<UnifiedApiStreamChunk>;

          let rawText = '';
          let lastPartial: Partial<ResolvedData> | null = null;

          for await (const chunk of stream) {
            const delta = chunk.choices?.[0]?.delta?.content ?? '';
            if (delta) {
              rawText += delta;
              lastPartial =
                tryParsePartialJson<Partial<ResolvedData>>(rawText) ??
                lastPartial;
            }
            yield {
              partial: lastPartial,
              delta,
              rawText,
              done: false,
              chunk,
            };
          }

          const finalParsed = tryExtractJson<unknown>(rawText) ?? {};
          const validation = await validateSchema<ResolvedData>(
            schema,
            finalParsed,
          );
          if (!validation.success) {
            throw new SchemaValidationError(
              `Structured stream validation failed: ${validation.errors.join('; ')}`,
              '',
              finalParsed,
            );
          }

          yield {
            partial: validation.data as Partial<ResolvedData>,
            delta: '',
            rawText,
            done: true,
            data: validation.data,
          };
        })();
      },

      /**
       * Creates a chat completion and verifies groundedness against context documents,
       * guarding against hallucinations with optional auto-retry / escalation.
       */
      createGroundingVerified: async (
        request: GroundingVerifiedRequest,
      ): Promise<{
        response: UnifiedApiResponse;
        grounding: GroundingVerificationResult;
      }> => {
        const result = await this.sentinel.executeVerifiedCompletion(
          request,
          this,
        );
        return {
          response: result.completion,
          grounding: result.grounding,
        };
      },
    },
  };

  /**
   * Starts the embedded local web metrics dashboard.
   */
  public async startDashboard(
    options?: Partial<DashboardServerOptions>,
  ): Promise<DashboardServer> {
    if (!this.dashboard) {
      this.dashboard = new DashboardServer({
        client: this,
        ...options,
      });
    }
    if (!this.dashboard.isRunning) {
      await this.dashboard.start();
    }
    return this.dashboard;
  }

  /**
   * Stops the embedded local web metrics dashboard.
   */
  public async stopDashboard(): Promise<void> {
    if (this.dashboard) {
      await this.dashboard.stop();
    }
  }

  /**
   * Stop all active background processes (canary prober, dashboard, timers) on the client.
   */
  public stop(): void {
    this.canary?.stop();
    void this.dashboard?.stop();
  }

  /**
   * Helper to accumulate streaming chunks into a single UnifiedApiResponse.
   */
  public async accumulateStream(
    stream: AsyncIterable<UnifiedApiStreamChunk>,
    options?: StreamAccumulatorOptions,
  ): Promise<UnifiedApiResponse> {
    return accumulateStream(stream, options);
  }

  /**
   * Helper to safely extract JSON from LLM text responses or response objects.
   */
  public extractJson<T = unknown>(
    textOrResponse: string | UnifiedApiResponse,
  ): T {
    return this.chat.completions.extractJson<T>(textOrResponse);
  }

  /**
   * Helper to safely attempt JSON extraction, returning null if parsing fails.
   */
  public tryExtractJson<T = unknown>(
    textOrResponse: string | UnifiedApiResponse,
  ): T | null {
    return this.chat.completions.tryExtractJson<T>(textOrResponse);
  }

  public readonly embeddings = {
    create: async (
      request: CreateEmbeddingRequest,
    ): Promise<CreateEmbeddingResponse> => {
      const model = this.resolveModel(request.model);
      let activeVirtualKeyId: string | undefined;
      if (request.virtualKey) {
        const vkAuth = await this.virtualKeys.authorizeRequest(
          request.virtualKey,
          { model },
        );
        if (!vkAuth.allowed) {
          throw new VirtualKeyError(
            vkAuth.reason || 'Unauthorized: Invalid Virtual API Key',
            vkAuth.statusCode as 401 | 402 | 403 | 429,
            vkAuth.keyId,
            vkAuth.tenantId,
          );
        }
        activeVirtualKeyId = vkAuth.keyId;
      }

      const fullReq: CreateEmbeddingRequest = {
        ...request,
        model,
      };

      if (this.rateLimiter) {
        const dummyReq: UnifiedApiRequest = {
          model,
          messages: [],
          user: request.user,
        };
        const candidateProviderId =
          this.router.getPrimaryCandidateProviderId(dummyReq);
        const inputTokens = Array.isArray(request.input)
          ? request.input.reduce(
              (acc, str) => acc + Math.ceil(str.length / 4),
              0,
            )
          : Math.ceil(request.input.length / 4);
        const check = await this.rateLimiter.check(dummyReq, {
          estimatedTokens: inputTokens,
          providerId: candidateProviderId,
        });
        if (!check.allowed && check.violation) {
          this.hooks?.onGatewayRateLimitWarning?.(check.violation);
          if (this.rateLimiter.action === 'block') {
            throw new GatewayRateLimitError(
              `Gateway rate limit exceeded: ${check.violation.limitType} limit reached for ${check.violation.key} (${check.violation.current}/${check.violation.limit}). Retry after ${check.violation.retryAfterSec}s.`,
              check.violation,
            );
          }
        }
      }

      const embRes = await this.router.executeEmbedding(fullReq);
      if (activeVirtualKeyId && embRes.usage) {
        const costUsd = FrontierModelRegistry.estimateCost(
          embRes.model || model,
          {
            promptTokens: embRes.usage.promptTokens || 0,
            completionTokens: 0,
          },
        );
        this.virtualKeys.recordSpend(
          activeVirtualKeyId,
          costUsd,
          embRes.usage.totalTokens || 0,
        );
      }
      return embRes;
    },
  };

  public readonly batch = {
    /**
     * Executes multiple non-streaming chat completion requests concurrently with
     * built-in concurrency control, fail-soft resilience, and progress reporting.
     */
    chat: async (
      requests: CreateChatCompletionRequestNonStreaming[],
      options?: BatchOptions,
    ): Promise<BatchResult<UnifiedApiResponse>> => {
      return executeBatch(
        requests,
        async (req) => {
          const res = await this.chat.completions.create(req);
          return res as UnifiedApiResponse;
        },
        options,
      );
    },

    /**
     * Executes multiple text embedding requests concurrently with
     * built-in concurrency control, fail-soft resilience, and progress reporting.
     */
    embeddings: async (
      requests: CreateEmbeddingRequest[],
      options?: BatchOptions,
    ): Promise<BatchResult<CreateEmbeddingResponse>> => {
      return executeBatch(
        requests,
        async (req) => this.embeddings.create(req),
        options,
      );
    },

    /**
     * General concurrency executor for running any custom async task over an array of items.
     */
    create: async <TReq, TRes>(
      items: TReq[],
      handler: (item: TReq, index: number) => Promise<TRes>,
      options?: BatchOptions,
    ): Promise<BatchResult<TRes>> => {
      return executeBatch(items, handler, options);
    },
  };

  public getMetrics(): SinapsMetrics {
    const base = this.router.getMetrics();
    if (this.llmo) {
      return {
        ...base,
        llmoMetrics: this.llmo.getMetrics(),
      };
    }
    return base;
  }

  /**
   * Helper to analyze and optimize prompt messages using LLMO (Large Language Model Optimization).
   */
  public optimizePrompt(
    request: UnifiedApiRequest,
    options?: LlmRequestOptimizationOptions,
  ): LlmOptimizationResult {
    const optimizer = this.llmo ?? new LlmOptimizer();
    return optimizer.optimize(request, options);
  }

  public async getCircuitBreakerStatus(): Promise<
    Record<string, CircuitBreakerStatus>
  > {
    return this.router.getCircuitBreakerStatus();
  }

  public async resetCircuitBreaker(providerId?: string): Promise<void> {
    return this.router.resetCircuitBreaker(providerId);
  }

  public async clearCache(): Promise<void> {
    this.clusteredCache.clear();
    return this.router.clearCache();
  }

  /**
   * Helper to locate the configured Gemini provider for context caching and frontier tools.
   */
  private getGeminiProvider(): GeminiProvider | undefined {
    return this.router
      .getProviders()
      .find(
        (p) =>
          p instanceof GeminiProvider ||
          p.name === 'Gemini' ||
          p.id.startsWith('gemini') ||
          typeof (p as unknown as Record<string, unknown>)
            .createCachedContent === 'function',
      ) as GeminiProvider | undefined;
  }

  /**
   * First-class Google Context Caching management control plane (>32k static prefix token caching).
   */
  public readonly contextCache = {
    /**
     * Evaluates whether a prompt or request meets the token threshold for context caching (default: 32,768 tokens).
     */
    evaluateEligibility: (
      request: Pick<UnifiedApiRequest, 'messages' | 'tools'>,
      minTokenThreshold?: number,
    ): ContextCacheEligibility => {
      return GeminiAgentBooster.evaluateContextCacheEligibility(
        request,
        minTokenThreshold,
      );
    },

    /**
     * Creates a cached content resource on Google Gemini for large static prompts.
     */
    create: async (
      options: CreateCachedContentOptions,
    ): Promise<CachedContentInfo> => {
      const provider = this.getGeminiProvider();
      if (!provider) {
        throw new Error(
          'Context caching requires a configured Gemini provider.',
        );
      }
      return provider.createCachedContent(options);
    },

    /**
     * Retrieves metadata for an existing cached content resource by name.
     */
    get: async (name: string): Promise<CachedContentInfo> => {
      const provider = this.getGeminiProvider();
      if (!provider) {
        throw new Error(
          'Context caching requires a configured Gemini provider.',
        );
      }
      return provider.getCachedContent(name);
    },

    /**
     * Lists active cached content resources.
     */
    list: async (pageSize?: number): Promise<CachedContentInfo[]> => {
      const provider = this.getGeminiProvider();
      if (!provider) {
        throw new Error(
          'Context caching requires a configured Gemini provider.',
        );
      }
      return provider.listCachedContents(pageSize);
    },

    /**
     * Deletes a cached content resource by name.
     */
    delete: async (name: string): Promise<void> => {
      const provider = this.getGeminiProvider();
      if (!provider) {
        throw new Error(
          'Context caching requires a configured Gemini provider.',
        );
      }
      return provider.deleteCachedContent(name);
    },
  };

  /**
   * Resolves a model name against configured model aliases.
   */
  public resolveModel(modelName?: string): string {
    if (!modelName) return 'default';
    return this.modelAliases.get(modelName) || modelName;
  }

  /**
   * Registers or updates a friendly model alias.
   */
  public setModelAlias(alias: string, targetModel: string): void {
    this.modelAliases.set(alias, targetModel);
  }

  /**
   * Returns all currently registered model aliases.
   */
  public getModelAliases(): Record<string, string> {
    return Object.fromEntries(this.modelAliases.entries());
  }

  /**
   * Removes a registered model alias.
   */
  public removeModelAlias(alias: string): boolean {
    return this.modelAliases.delete(alias);
  }

  /**
   * Checks the health and liveness of all configured providers.
   */
  public async checkHealth(
    options?: HealthCheckOptions,
  ): Promise<GatewayHealthReport> {
    return this.router.checkHealth(options);
  }

  /**
   * Formats current gateway telemetry metrics into Prometheus / OpenMetrics exposition format.
   */
  public exportPrometheusMetrics(options?: PrometheusExportOptions): string {
    return this.router.exportPrometheusMetrics(options);
  }

  /**
   * Alias for exportPrometheusMetrics.
   */
  public toPrometheusMetrics(options?: PrometheusExportOptions): string {
    return this.exportPrometheusMetrics(options);
  }

  /**
   * Formats current gateway telemetry metrics into OpenTelemetry (OTLP v1 JSON) ResourceMetrics structure.
   */
  public exportOtelMetrics(options?: OtelExportOptions): OtelResourceMetrics {
    return this.router.exportOtelMetrics(options);
  }

  /**
   * Alias for exportOtelMetrics.
   */
  public toOtelMetrics(options?: OtelExportOptions): OtelResourceMetrics {
    return this.exportOtelMetrics(options);
  }

  private recordSpan(span: GenAiSpan): void {
    const normalized: GenAiSpan = {
      traceId: span.traceId || generateTraceId(),
      spanId: span.spanId || generateSpanId(),
      ...span,
    };
    this.recordedSpans.push(normalized);
    if (this.recordedSpans.length > this.maxRecordedSpans) {
      this.recordedSpans.shift();
    }
  }

  /**
   * Returns automatically collected OpenTelemetry GenAI spans from client requests.
   */
  public getRecordedSpans(): GenAiSpan[] {
    return [...this.recordedSpans];
  }

  /**
   * Clears the internal OpenTelemetry GenAI span ring buffer.
   */
  public clearRecordedSpans(): void {
    this.recordedSpans = [];
  }

  /**
   * Formats internal GenAI spans (or automatically recorded client spans if omitted)
   * into OpenTelemetry (OTLP v1 JSON) Trace Payload.
   */
  public toOtelTraces(
    spans?: GenAiSpan[],
    options?: OtelTraceExportOptions,
  ): OtelTracePayload {
    return toOtelTracePayload(spans ?? this.recordedSpans, options);
  }

  /**
   * Exports OpenTelemetry GenAI traces (or automatically recorded client spans if omitted)
   * directly to an OTLP collector endpoint (/v1/traces).
   */
  public async exportOtelTraces(
    spans?: GenAiSpan[],
    options?: OtelTraceExportOptions,
  ): Promise<{ success: boolean; status?: number; error?: string }> {
    return exportOtelTraces(spans ?? this.recordedSpans, options);
  }

  /**
   * Runs an autonomous multi-step tool-calling agent loop.
   *
   * Repeatedly queries the model with available MCP tools, executes requested tool calls
   * via the McpToolBridge, feeds results back into the conversation, and returns the final
   * response and complete conversation history once the model finishes or maxSteps is reached.
   */
  public async runWithTools(
    options: RunWithToolsOptions,
  ): Promise<RunWithToolsResult> {
    const maxSteps = options.maxSteps ?? 5;
    const bridge = options.mcpBridge ?? this.mcp;
    const currentMessages: ChatMessage[] = [...options.messages];
    const steps: RunWithToolsStep[] = [];
    const startCost = this.getMetrics().estimatedCostUsd;
    let totalTokens = 0;
    let latestResponse!: UnifiedApiResponse;

    const tools =
      options.tools && options.tools.length > 0
        ? options.tools
        : bridge.getTools();

    for (let stepIndex = 1; stepIndex <= maxSteps; stepIndex++) {
      if (options.signal?.aborted) {
        throw new DOMException('The user aborted a request.', 'AbortError');
      }

      const stepStart = Date.now();
      const req: CreateChatCompletionRequestNonStreaming = {
        ...options,
        messages: currentMessages,
        stream: false,
        tools: tools.length > 0 ? tools : undefined,
      };

      const response = (await this.chat.completions.create(
        req,
      )) as UnifiedApiResponse;
      latestResponse = response;

      const promptTokens = response.usage?.promptTokens || 0;
      const completionTokens = response.usage?.completionTokens || 0;
      const stepTokens =
        response.usage?.totalTokens || promptTokens + completionTokens;
      totalTokens += stepTokens;

      const choice = response.choices?.[0];
      const toolCalls = choice?.message?.tool_calls;

      if (!toolCalls || toolCalls.length === 0) {
        if (choice?.message) {
          currentMessages.push(choice.message);
        }
        break;
      }

      currentMessages.push(choice.message);

      const toolResults = await bridge.executeToolCalls(toolCalls, {
        signal: options.signal,
        user: options.user,
        timeoutMs: options.toolTimeoutMs,
      });

      for (const tr of toolResults) {
        currentMessages.push(tr);
      }

      const durationMs = Date.now() - stepStart;
      const step: RunWithToolsStep = {
        stepIndex,
        assistantMessage: choice.message,
        toolCalls,
        toolResults,
        durationMs,
        usage: response.usage,
      };
      steps.push(step);

      if (options.onStep) {
        await options.onStep(step);
      }
    }

    const endCost = this.getMetrics().estimatedCostUsd;
    const totalCostUsd = Number(Math.max(0, endCost - startCost).toFixed(6));

    return {
      response: latestResponse,
      messages: currentMessages,
      steps,
      totalSteps: steps.length,
      totalTokens,
      totalCostUsd,
    };
  }

  /**
   * Runs a streaming autonomous multi-step tool-calling agent loop.
   *
   * Yields real-time `AgentStreamEvent` items (`step-start`, `text-delta`, `reasoning-delta`,
   * `tool-call-start`, `tool-call-result`, `step-finish`, and `done`) while accumulating
   * fragmented streaming tool call arguments and executing MCP tools between turns.
   */
  public async *runWithToolsStream(
    options: RunWithToolsStreamOptions,
  ): AsyncGenerator<AgentStreamEvent, RunWithToolsResult, unknown> {
    const maxSteps = options.maxSteps ?? 5;
    const bridge = options.mcpBridge ?? this.mcp;
    const currentMessages: ChatMessage[] = [...options.messages];
    const steps: RunWithToolsStep[] = [];
    const startCost = this.getMetrics().estimatedCostUsd;
    let totalTokens = 0;
    let latestResponse!: UnifiedApiResponse;

    const tools =
      options.tools && options.tools.length > 0
        ? options.tools
        : bridge.getTools();

    for (let stepIndex = 1; stepIndex <= maxSteps; stepIndex++) {
      if (options.signal?.aborted) {
        throw new DOMException('The user aborted a request.', 'AbortError');
      }

      yield { type: 'step-start', stepIndex };

      const stepStart = Date.now();
      const req: CreateChatCompletionRequestStreaming = {
        ...options,
        messages: currentMessages,
        stream: true,
        tools: tools.length > 0 ? tools : undefined,
      };

      const stream = await this.chat.completions.create(req);

      let responseId = `agent-step-${stepIndex}`;
      let responseModel = options.model || 'default';
      let responseProvider: string | undefined;
      let contentAcc = '';
      let reasoningAcc = '';
      let finishReason = 'stop';
      let stepUsage: ApiUsage | undefined;
      let stepGrounding: GroundingMetadata | undefined;
      const toolCallsMap = new Map<
        number,
        { id: string; name: string; arguments: string }
      >();

      for await (const chunk of stream) {
        if (chunk.id) responseId = chunk.id;
        if (chunk.model) responseModel = chunk.model;
        if (chunk.provider) responseProvider = chunk.provider;
        if (chunk.usage) stepUsage = chunk.usage;
        if (chunk.grounding) stepGrounding = chunk.grounding;

        const choice = chunk.choices?.[0];
        if (!choice) continue;

        if (choice.finishReason) {
          finishReason = choice.finishReason;
        }

        const delta = choice.delta;
        if (
          typeof delta.reasoning_content === 'string' &&
          delta.reasoning_content
        ) {
          reasoningAcc += delta.reasoning_content;
          yield {
            type: 'reasoning-delta',
            stepIndex,
            reasoningDelta: delta.reasoning_content,
            chunk,
          };
        }

        if (typeof delta.content === 'string' && delta.content) {
          contentAcc += delta.content;
          yield {
            type: 'text-delta',
            stepIndex,
            textDelta: delta.content,
            chunk,
          };
        }

        if (Array.isArray(delta.tool_calls)) {
          for (const tc of delta.tool_calls) {
            const idx = tc.index ?? 0;
            const existing = toolCallsMap.get(idx) || {
              id: '',
              name: '',
              arguments: '',
            };
            if (tc.id) existing.id = tc.id;
            if (tc.function?.name) existing.name += tc.function.name;
            if (tc.function?.arguments) {
              existing.arguments += tc.function.arguments;
            }
            toolCallsMap.set(idx, existing);
          }
        }
      }

      const assembledToolCalls: ToolCall[] = Array.from(toolCallsMap.entries())
        .sort(([a], [b]) => a - b)
        .map(([idx, tc]) => ({
          id: tc.id || `call_${stepIndex}_${idx}`,
          type: 'function' as const,
          function: {
            name: tc.name,
            arguments: tc.arguments || '{}',
          },
        }));

      const assistantMessage: UnifiedApiResponse['choices'][number]['message'] =
        {
          role: 'assistant',
          content: contentAcc.length > 0 ? contentAcc : null,
          ...(reasoningAcc.length > 0
            ? { reasoning_content: reasoningAcc }
            : {}),
          ...(assembledToolCalls.length > 0
            ? { tool_calls: assembledToolCalls }
            : {}),
          ...(stepGrounding ? { grounding: stepGrounding } : {}),
        };

      latestResponse = {
        id: responseId,
        model: responseModel,
        provider: responseProvider,
        choices: [
          {
            message: assistantMessage,
            finishReason:
              assembledToolCalls.length > 0 ? 'tool_calls' : finishReason,
          },
        ],
        usage: stepUsage,
        grounding: stepGrounding,
      };

      if (stepUsage) {
        const promptTokens = stepUsage.promptTokens || 0;
        const completionTokens = stepUsage.completionTokens || 0;
        totalTokens += stepUsage.totalTokens || promptTokens + completionTokens;
      }

      if (assembledToolCalls.length === 0) {
        currentMessages.push(assistantMessage);
        break;
      }

      currentMessages.push(assistantMessage);

      yield {
        type: 'tool-call-start',
        stepIndex,
        toolCalls: assembledToolCalls,
      };

      const toolExecutions = await Promise.all(
        assembledToolCalls.map(async (tc) => {
          const mcpRes = await bridge.executeToolCall(tc, {
            signal: options.signal,
            user: options.user,
            timeoutMs: options.toolTimeoutMs,
          });
          const textOutput = mcpRes.content
            .map((c) => {
              if (c.type === 'text') return c.text;
              if (c.type === 'resource') {
                return c.resource.text ?? `[Resource: ${c.resource.uri}]`;
              }
              return `[Image: ${c.mimeType}]`;
            })
            .join('\n');

          const toolMessage: ChatMessage = {
            role: 'tool',
            tool_call_id: tc.id,
            name: tc.function.name,
            content: textOutput,
          };

          return {
            tc,
            mcpRes,
            toolMessage,
          };
        }),
      );

      const toolResults: ChatMessage[] = [];
      for (const item of toolExecutions) {
        toolResults.push(item.toolMessage);
        currentMessages.push(item.toolMessage);

        yield {
          type: 'tool-call-result',
          stepIndex,
          toolCallId: item.tc.id,
          toolName: item.tc.function.name,
          result: item.mcpRes,
          toolMessage: item.toolMessage,
        };
      }

      const durationMs = Date.now() - stepStart;
      const step: RunWithToolsStep = {
        stepIndex,
        assistantMessage,
        toolCalls: assembledToolCalls,
        toolResults,
        durationMs,
        usage: stepUsage,
      };
      steps.push(step);

      if (options.onStep) {
        await options.onStep(step);
      }

      yield {
        type: 'step-finish',
        stepIndex,
        step,
      };
    }

    const endCost = this.getMetrics().estimatedCostUsd;
    const totalCostUsd = Number(Math.max(0, endCost - startCost).toFixed(6));

    const finalResult: RunWithToolsResult = {
      response: latestResponse,
      messages: currentMessages,
      steps,
      totalSteps: steps.length,
      totalTokens,
      totalCostUsd,
    };

    yield {
      type: 'done',
      result: finalResult,
    };

    return finalResult;
  }

  /**
   * Instantiate an in-process multi-agent swarm orchestrator
   * supporting role-based specialist delegation, A2A handoffs, and shared memory.
   */
  public swarm(options: AgentSwarmOptions): AgentSwarm {
    return new AgentSwarm(this, {
      personaRegistry: options.personaRegistry ?? this.personas,
      ...options,
    });
  }

  /**
   * Instantiate an in-process speculative stream verifier coupling an ultra-fast streaming
   * draft model with a background heavy reasoning auditor for real-time claim validation.
   */
  public createSpeculativeStream(
    options: SpeculativeStreamOptions,
  ): SpeculativeStreamVerifier {
    return new SpeculativeStreamVerifier(options);
  }
}
