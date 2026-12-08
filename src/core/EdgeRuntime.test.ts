/**
 * SinapsAI - In-Process AI Gateway & Control Plane
 *
 * @author Roedy Rustam <roedyrustam.id@gmail.com>
 * @copyright 2026 Roedy Rustam
 * @license MIT
 */

import { describe, expect, it, vi } from 'vitest';
import {
  AnthropicProvider,
  DeepSeekProvider,
  GeminiProvider,
  GroqProvider,
  InMemoryStorage,
  MoonshotProvider,
  OllamaProvider,
  OpenAiProvider,
  OpenRouterProvider,
  QwenProvider,
  SinapsClient,
  ZhipuProvider,
} from '../index.js';
import { parseSSE } from '../utils/stream.js';

describe('Edge Runtime Certification', () => {
  it('should initialize InMemoryStorage without background timers when autoSweep is false', async () => {
    const storage = new InMemoryStorage({ autoSweep: false });
    await storage.set('edge-key', { value: 123 }, 60);

    const result = await storage.get<{ value: number }>('edge-key');
    expect(result).toEqual({ value: 123 });

    const counter = await storage.increment('edge-counter');
    expect(counter).toBe(1);

    await storage.delete('edge-key');
    expect(await storage.get('edge-key')).toBeNull();
    storage.destroy();
  });

  it('should instantiate all providers without relying on Node-specific globals or modules', () => {
    const openai = new OpenAiProvider({ apiKey: 'mock-key' });
    const anthropic = new AnthropicProvider({ apiKey: 'mock-key' });
    const gemini = new GeminiProvider({ apiKey: 'mock-key' });
    const groq = new GroqProvider({ apiKey: 'mock-key' });
    const openrouter = new OpenRouterProvider({ apiKey: 'mock-key' });
    const deepseek = new DeepSeekProvider({ apiKey: 'mock-key' });
    const qwen = new QwenProvider({ apiKey: 'mock-key' });
    const moonshot = new MoonshotProvider({ apiKey: 'mock-key' });
    const zhipu = new ZhipuProvider({ apiKey: 'mock-key' });
    const ollama = new OllamaProvider();

    expect(openai.name).toBe('OpenAI');
    expect(anthropic.name).toBe('Anthropic');
    expect(gemini.name).toBe('Gemini');
    expect(groq.name).toBe('Groq');
    expect(openrouter.name).toBe('OpenRouter');
    expect(deepseek.name).toBe('DeepSeek');
    expect(qwen.name).toBe('Qwen');
    expect(moonshot.name).toBe('Moonshot');
    expect(zhipu.name).toBe('Zhipu');
    expect(ollama.name).toBe('Ollama');
  });

  it('should parse Web Streams SSE correctly in edge runtime environment', async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode('event: ping\ndata: {"ok":true}\n\n'),
        );
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    const mockResponse = new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream' },
    });

    const messages = [];
    for await (const msg of parseSSE(mockResponse)) {
      messages.push(msg);
    }

    expect(messages).toHaveLength(1);
    expect(messages[0].event).toBe('ping');
    expect(messages[0].data).toBe('{"ok":true}');
  });

  it('should execute SinapsClient end-to-end in edge configuration', async () => {
    const edgeStorage = new InMemoryStorage({ autoSweep: false });
    const mockProvider = {
      id: 'edge-provider-1',
      name: 'EdgeMock',
      generateContent: vi.fn().mockResolvedValue({
        id: 'edge-123',
        model: 'edge-model',
        choices: [
          {
            message: { role: 'assistant' as const, content: 'Edge response' },
            finishReason: 'stop',
          },
        ],
      }),
    };

    const client = new SinapsClient({
      providers: [mockProvider],
      storage: edgeStorage,
      circuitBreaker: { failureThreshold: 3, resetTimeoutMs: 5000 },
    });

    const response = await client.chat.completions.create({
      model: 'edge-model',
      messages: [{ role: 'user', content: 'Ping from Cloudflare Worker' }],
    });

    expect(response.choices[0].message.content).toBe('Edge response');
    expect(mockProvider.generateContent).toHaveBeenCalledTimes(1);
    edgeStorage.destroy();
  });

  it('resolves all modular subpath barrels cleanly in Edge environments', async () => {
    const [providersMod, mcpMod, ragMod, swarmMod, aiSdkMod] =
      await Promise.all([
        import('../providers/index.js'),
        import('../mcp/index.js'),
        import('../rag/index.js'),
        import('../swarm/index.js'),
        import('../ai-sdk/index.js'),
      ]);

    expect(typeof providersMod.OpenAiProvider).toBe('function');
    expect(typeof mcpMod.McpToolBridge).toBe('function');
    expect(typeof ragMod.HybridRagEngine).toBe('function');
    expect(typeof swarmMod.AgentSwarm).toBe('function');
    expect(typeof aiSdkMod.createSinapsAI).toBe('function');
  });
});
