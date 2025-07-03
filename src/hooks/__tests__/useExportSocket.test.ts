
import { renderHook, act } from '@testing-library/react';
import { useExportSocket } from '../useExportSocket';

describe('useExportSocket', () => {
  let originalWebSocket: any;
  let mockWebSocket: any;

  beforeEach(() => {
    originalWebSocket = global.WebSocket;
    
    // Create a mock WebSocket class
    mockWebSocket = class MockWebSocket {
      static instances: any[] = [];
      onopen: any = null;
      onmessage: any = null;
      onclose: any = null;
      onerror: any = null;
      close = jest.fn();
      url: string;

      constructor(url: string) {
        this.url = url;
        MockWebSocket.instances.push(this);
        // Simulate connection delay
        setTimeout(() => {
          if (this.onopen) this.onopen();
        }, 0);
      }

      send() {}
    };

    global.WebSocket = mockWebSocket as any;
  });

  afterEach(() => {
    global.WebSocket = originalWebSocket;
    mockWebSocket.instances = [];
    jest.clearAllMocks();
  });

  it('should initialize with pending status', () => {
    const { result } = renderHook(() =>
      useExportSocket({ exportId: 123, autoReconnect: false })
    );

    expect(result.current.status).toBe('pending');
    expect(result.current.connected).toBe(false);
    expect(result.current.lastMessage).toBe(null);
  });

  it('should connect to WebSocket and update connected status', async () => {
    const { result } = renderHook(() =>
      useExportSocket({ exportId: 123, autoReconnect: false })
    );

    // Wait for connection
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 10));
    });

    expect(result.current.connected).toBe(true);
    expect(mockWebSocket.instances).toHaveLength(1);
  });

  it('should receive a message and update status', async () => {
    const { result } = renderHook(() =>
      useExportSocket({ exportId: 123, autoReconnect: false })
    );

    const socket = mockWebSocket.instances[0];

    const message = JSON.stringify({
      exportId: 123,
      status: 'completed',
      timestamp: new Date().toISOString(),
    });

    act(() => {
      if (socket.onmessage) {
        socket.onmessage({ data: message });
      }
    });

    expect(result.current.status).toBe('completed');
    expect(result.current.lastMessage?.exportId).toBe(123);
    expect(result.current.lastMessage?.status).toBe('completed');
  });

  it('should ignore messages from other exportIds', async () => {
    const { result } = renderHook(() =>
      useExportSocket({ exportId: 123, autoReconnect: false })
    );

    const socket = mockWebSocket.instances[0];

    const message = JSON.stringify({
      exportId: 456, // Different export ID
      status: 'completed',
      timestamp: new Date().toISOString(),
    });

    act(() => {
      if (socket.onmessage) {
        socket.onmessage({ data: message });
      }
    });

    expect(result.current.status).toBe('pending'); // Should remain unchanged
    expect(result.current.lastMessage).toBe(null);
  });

  it('should handle connection errors', async () => {
    const { result } = renderHook(() =>
      useExportSocket({ exportId: 123, autoReconnect: false })
    );

    const socket = mockWebSocket.instances[0];
    const errorEvent = new Event('error');

    act(() => {
      if (socket.onerror) {
        socket.onerror(errorEvent);
      }
    });

    expect(result.current.error).toBe(errorEvent);
  });

  it('should close socket on unmount', () => {
    const { unmount } = renderHook(() =>
      useExportSocket({ exportId: 123, autoReconnect: false })
    );

    const socket = mockWebSocket.instances[0];
    
    unmount();

    expect(socket.close).toHaveBeenCalled();
  });
});
