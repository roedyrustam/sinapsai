/**
 * SinapsAI - In-Process AI Gateway & Control Plane
 * Tests for RealtimeClient and RealtimeSession
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RealtimeClient, RealtimeSession } from './RealtimeClient.js';
import { SinapsClient } from './SinapsClient.js';

class MockWebSocket {
  public static OPEN = 1;
  public static CLOSED = 3;
  public readyState = 0;
  public url: string;
  public protocols?: string | string[];
  public sentMessages: string[] = [];
  public onopen?: () => void;
  public onclose?: (event: { code: number; reason: string }) => void;
  public onerror?: (event: unknown) => void;
  public onmessage?: (event: { data: unknown }) => void;

  constructor(url: string, protocols?: string | string[]) {
    this.url = url;
    this.protocols = protocols;
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN;
      this.onopen?.();
    }, 5);
  }

  public send(data: string) {
    this.sentMessages.push(data);
  }

  public close() {
    this.readyState = MockWebSocket.CLOSED;
    this.onclose?.({ code: 1000, reason: 'Normal closure' });
  }

  public simulateMessage(data: unknown) {
    this.onmessage?.({ data });
  }
}

describe('RealtimeClient & RealtimeSession', () => {
  // biome-ignore lint/suspicious/noExplicitAny: mock global WebSocket
  let originalWebSocket: any;

  beforeEach(() => {
    originalWebSocket = globalThis.WebSocket;
    // biome-ignore lint/suspicious/noExplicitAny: mock global WebSocket
    globalThis.WebSocket = MockWebSocket as any;
  });

  afterEach(() => {
    globalThis.WebSocket = originalWebSocket;
  });

  it('connects to OpenAI Realtime and sends initial session config', async () => {
    const client = new RealtimeClient();
    const onOpen = vi.fn();
    const onTextDelta = vi.fn();

    const session = await client.connect({
      provider: 'openai',
      model: 'gpt-4o-realtime-preview',
      apiKey: 'sk-test-realtime',
      instructions: 'Be an ultra-concise assistant.',
      onOpen,
      onTextDelta,
    });

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(session.connected).toBe(true);

    // Verify session.update was sent
    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws = (session as any).ws as MockWebSocket;
    expect(ws.sentMessages.length).toBeGreaterThan(0);
    const initEvent = JSON.parse(ws.sentMessages[0]);
    expect(initEvent.type).toBe('session.update');
    expect(initEvent.session.instructions).toBe(
      'Be an ultra-concise assistant.',
    );

    // Simulate incoming delta
    ws.simulateMessage(
      JSON.stringify({
        type: 'response.text.delta',
        delta: 'Hello real-time!',
      }),
    );
    expect(onTextDelta).toHaveBeenCalledWith('Hello real-time!');

    session.close();
    expect(session.connected).toBe(false);
  });

  it('sends text and audio turns properly', async () => {
    const session = new RealtimeSession({
      provider: 'openai',
      apiKey: 'sk-test',
    });
    await session.connect();

    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws = (session as any).ws as MockWebSocket;
    ws.sentMessages = []; // clear init

    session.sendText('Summarize audio stream');
    expect(ws.sentMessages.length).toBe(2);
    const textEvent = JSON.parse(ws.sentMessages[0]);
    expect(textEvent.type).toBe('conversation.item.create');
    expect(textEvent.item.content[0].text).toBe('Summarize audio stream');
    expect(JSON.parse(ws.sentMessages[1]).type).toBe('response.create');

    session.sendAudio('AQIDBA==');
    const audioEvent = JSON.parse(ws.sentMessages[2]);
    expect(audioEvent.type).toBe('input_audio_buffer.append');
    expect(audioEvent.audio).toBe('AQIDBA==');

    session.commitAudio();
    expect(JSON.parse(ws.sentMessages[3]).type).toBe(
      'input_audio_buffer.commit',
    );
    expect(JSON.parse(ws.sentMessages[4]).type).toBe('response.create');

    session.close();
  });

  it('dispatches audio delta and audio transcript delta events', async () => {
    const onAudioDelta = vi.fn();
    const onTextDelta = vi.fn();

    const session = new RealtimeSession({
      provider: 'openai',
      apiKey: 'key',
      onAudioDelta,
      onTextDelta,
    });
    await session.connect();

    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws = (session as any).ws as MockWebSocket;

    ws.simulateMessage(
      JSON.stringify({
        type: 'response.audio.delta',
        delta: 'SGVsbG8gYXVkaW8=',
      }),
    );
    expect(onAudioDelta).toHaveBeenCalledWith('SGVsbG8gYXVkaW8=');

    ws.simulateMessage(
      JSON.stringify({
        type: 'response.audio_transcript.delta',
        delta: 'Transcribed text.',
      }),
    );
    expect(onTextDelta).toHaveBeenCalledWith('Transcribed text.');

    session.close();
  });

  it('resolves correct WebSocket URL for Gemini Live', async () => {
    const session = new RealtimeSession({
      provider: 'gemini',
      apiKey: 'gemini-key-123',
    });
    await session.connect();

    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws = (session as any).ws as MockWebSocket;
    expect(ws.url).toContain('generativelanguage.googleapis.com');
    expect(ws.url).toContain('key=gemini-key-123');

    session.close();
  });

  it('integrates with SinapsClient directly via client.realtime', async () => {
    const client = new SinapsClient({
      providers: [
        {
          id: 'test',
          name: 'test',
          models: ['m'],
          apiKey: 'k',
        },
      ],
    });

    expect(client.realtime).toBeInstanceOf(RealtimeClient);
  });

  it('implements Gemini Live v1beta BidiGenerateContent setup, text, audio, video frames & serverContent events', async () => {
    const onSetupComplete = vi.fn();
    const onThinkingDelta = vi.fn();
    const onTextDelta = vi.fn();
    const onAudioDelta = vi.fn();
    const onTurnComplete = vi.fn();
    const onInterrupted = vi.fn();

    const session = new RealtimeSession({
      provider: 'gemini',
      apiKey: 'gem-live-key',
      instructions: 'Be concise.',
      voice: 'Puck',
      onSetupComplete,
      onThinkingDelta,
      onTextDelta,
      onAudioDelta,
      onTurnComplete,
      onInterrupted,
    });
    await session.connect();

    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws = (session as any).ws as MockWebSocket;
    expect(ws.url).toContain('v1beta.GenerativeService.BidiGenerateContent');
    expect(ws.url).toContain('key=gem-live-key');

    const setupPayload = JSON.parse(ws.sentMessages[0]);
    expect(setupPayload.setup.model).toBe(
      'models/gemini-3.1-flash-live-preview',
    );
    expect(setupPayload.setup.systemInstruction.parts[0].text).toBe(
      'Be concise.',
    );

    session.sendText('Analyze frame');
    const textPayload = JSON.parse(ws.sentMessages[1]);
    expect(textPayload.clientContent.turns[0].parts[0].text).toBe(
      'Analyze frame',
    );
    expect(textPayload.clientContent.turnComplete).toBe(true);

    session.sendAudio('UklGRg==');
    expect(JSON.parse(ws.sentMessages[2])).toEqual({
      realtimeInput: {
        audio: { mimeType: 'audio/pcm;rate=16000', data: 'UklGRg==' },
      },
    });

    session.sendVideoFrame('/9j/4AAQ', 'image/jpeg');
    expect(JSON.parse(ws.sentMessages[3])).toEqual({
      realtimeInput: {
        video: { mimeType: 'image/jpeg', data: '/9j/4AAQ' },
      },
    });

    session.commitAudio();
    expect(JSON.parse(ws.sentMessages[4])).toEqual({
      realtimeInput: { audioStreamEnd: true },
    });

    ws.simulateMessage(JSON.stringify({ setupComplete: {} }));
    expect(onSetupComplete).toHaveBeenCalledTimes(1);

    ws.simulateMessage(
      JSON.stringify({
        serverContent: {
          modelTurn: {
            parts: [
              { thought: true, text: 'Evaluating visual cue...' },
              { text: 'I see a dashboard.' },
              { inlineData: { mimeType: 'audio/pcm', data: 'QVVESU8=' } },
            ],
          },
          outputTranscription: { text: 'Dashboard detected.' },
          turnComplete: true,
        },
      }),
    );
    expect(onThinkingDelta).toHaveBeenCalledWith('Evaluating visual cue...');
    expect(onTextDelta).toHaveBeenCalledWith('Dashboard detected.');
    expect(onTextDelta).toHaveBeenCalledWith('I see a dashboard.');
    expect(onAudioDelta).toHaveBeenCalledWith('QVVESU8=');
    expect(onTurnComplete).toHaveBeenCalledTimes(1);

    ws.simulateMessage(
      JSON.stringify({ serverContent: { interrupted: true } }),
    );
    expect(onInterrupted).toHaveBeenCalledTimes(1);

    session.close();
  });

  it('handles OpenAI Realtime GA output_text / output_audio / output_audio_transcript deltas', async () => {
    const onTextDelta = vi.fn();
    const onAudioDelta = vi.fn();

    const session = new RealtimeSession({
      provider: 'openai',
      apiKey: 'sk-ga',
      onTextDelta,
      onAudioDelta,
    });
    await session.connect();

    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws = (session as any).ws as MockWebSocket;
    expect(ws.url).toContain('model=gpt-realtime');

    ws.simulateMessage(
      JSON.stringify({ type: 'response.output_text.delta', delta: 'GA text ' }),
    );
    ws.simulateMessage(
      JSON.stringify({
        type: 'response.output_audio_transcript.delta',
        delta: 'transcript',
      }),
    );
    ws.simulateMessage(
      JSON.stringify({ type: 'response.output_audio.delta', delta: 'T0FC' }),
    );

    expect(onTextDelta).toHaveBeenCalledWith('GA text ');
    expect(onTextDelta).toHaveBeenCalledWith('transcript');
    expect(onAudioDelta).toHaveBeenCalledWith('T0FC');
    session.close();
  });

  it('supports Qwen-Omni Realtime WebSocket and auto-executes MCP tools live', async () => {
    const { McpToolBridge } = await import('./McpBridge.js');
    const bridge = new McpToolBridge();
    bridge.registerTool({
      name: 'get_stock_price',
      description: 'Fetch live stock quote',
      inputSchema: {
        type: 'object',
        properties: { ticker: { type: 'string' } },
      },
      handler: ({ ticker }: { ticker: string }) => ({
        ticker,
        priceUsd: 188.5,
      }),
    });

    const onToolCall = vi.fn();
    const session = new RealtimeSession({
      provider: 'qwen',
      apiKey: 'sk-dashscope-live',
      mcpBridge: bridge,
      onToolCall,
    });
    await session.connect();

    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws = (session as any).ws as MockWebSocket;
    expect(ws.url).toContain(
      'wss://dashscope-intl.aliyuncs.com/api-ws/v1/realtime?model=qwen3-omni-flash-realtime',
    );

    const initMsg = JSON.parse(ws.sentMessages[0]);
    expect(initMsg.session.voice).toBe('Cherry');
    expect(initMsg.session.tools[0].name).toBe('get_stock_price');

    ws.simulateMessage(
      JSON.stringify({
        type: 'response.function_call_arguments.done',
        call_id: 'call_qwen_1',
        name: 'get_stock_price',
        arguments: '{"ticker":"NVDA"}',
      }),
    );

    await new Promise((r) => setTimeout(r, 15));

    expect(onToolCall).toHaveBeenCalledWith(
      'get_stock_price',
      '{"ticker":"NVDA"}',
      expect.stringContaining('188.5'),
    );
    const toolOutMsg = JSON.parse(ws.sentMessages[1]);
    expect(toolOutMsg.type).toBe('conversation.item.create');
    expect(toolOutMsg.item.type).toBe('function_call_output');
    expect(toolOutMsg.item.call_id).toBe('call_qwen_1');
    expect(JSON.parse(ws.sentMessages[2])).toEqual({ type: 'response.create' });

    session.close();
  });

  it('decodes binary Uint8Array and ArrayBuffer WebSocket JSON frames', async () => {
    const onTextDelta = vi.fn();
    const session = new RealtimeSession({
      provider: 'openai',
      apiKey: 'key',
      onTextDelta,
    });
    await session.connect();

    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws = (session as any).ws as MockWebSocket;
    const encoder = new TextEncoder();

    const uint8Payload = encoder.encode(
      JSON.stringify({
        type: 'response.output_text.delta',
        delta: 'Binary Uint8Array frame ',
      }),
    );
    ws.simulateMessage(uint8Payload);

    const arrayBufferPayload = encoder.encode(
      JSON.stringify({
        type: 'response.output_text.delta',
        delta: 'and ArrayBuffer frame',
      }),
    ).buffer;
    ws.simulateMessage(arrayBufferPayload);

    expect(onTextDelta).toHaveBeenNthCalledWith(1, 'Binary Uint8Array frame ');
    expect(onTextDelta).toHaveBeenNthCalledWith(2, 'and ArrayBuffer frame');

    session.close();
  });

  it('supports autoReconnect on unexpected close and heartbeat keepalive frames', async () => {
    const onReconnecting = vi.fn();
    const onReconnected = vi.fn();

    const session = new RealtimeSession({
      provider: 'openai',
      apiKey: 'key',
      autoReconnect: true,
      maxReconnectAttempts: 2,
      reconnectDelayMs: 15,
      heartbeatIntervalMs: 15,
      onReconnecting,
      onReconnected,
    });
    await session.connect();

    // Wait for at least one heartbeat keepalive
    await new Promise((r) => setTimeout(r, 25));
    // biome-ignore lint/suspicious/noExplicitAny: mock inspection
    const ws1 = (session as any).ws as MockWebSocket;
    expect(ws1.sentMessages.length).toBeGreaterThanOrEqual(2);

    // Simulate unexpected drop (without calling session.close())
    ws1.close();

    await new Promise((r) => setTimeout(r, 40));
    expect(onReconnecting).toHaveBeenCalledWith(1, 15);
    expect(onReconnected).toHaveBeenCalledTimes(1);
    expect(session.connected).toBe(true);

    session.close();
    expect(session.connected).toBe(false);
  });
});
