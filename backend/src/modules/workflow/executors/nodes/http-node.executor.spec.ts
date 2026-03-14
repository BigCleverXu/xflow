import { executeHttpNode } from './http-node.executor';
import type { NodeExecutionContext } from '../node-executor.interface';

describe('executeHttpNode', () => {
  const createMockContext = (
    properties: Record<string, any> = {},
    outputCache: Map<string, any> = new Map(),
  ): NodeExecutionContext => ({
    nodeId: 'test-http-node',
    nodeType: 'http-node',
    nodeText: '测试HTTP节点',
    properties,
    inputData: null,
    outputCache,
  });

  const mockFetch = jest.fn();
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = mockFetch;
    mockFetch.mockReset();
    jest.useFakeTimers();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.useRealTimers();
  });

  const createMockResponse = (
    ok: boolean,
    status: number,
    statusText: string,
    body: any,
    headers: Record<string, string> = {},
  ): Response => {
    const responseHeaders = new Headers();
    Object.entries(headers).forEach(([key, value]) => {
      responseHeaders.set(key, value);
    });

    return {
      ok,
      status,
      statusText,
      headers: responseHeaders,
      text: jest
        .fn()
        .mockResolvedValue(
          typeof body === 'string' ? body : JSON.stringify(body),
        ),
    } as unknown as Response;
  };

  describe('GET 请求成功', () => {
    it('应该成功执行 GET 请求并返回数据', async () => {
      const mockResponse = { id: 1, name: 'test' };
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', mockResponse, {
          'content-type': 'application/json',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/users',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(200);
      expect(result.outputData.statusText).toBe('OK');
      expect(result.outputData.data).toBe(JSON.stringify(mockResponse));
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        }),
      );
    });

    it('应该使用默认 URL 当未提供时', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
      });

      await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com',
        expect.any(Object),
      );
    });
  });

  describe('POST 请求成功（带请求体）', () => {
    it('应该成功执行 POST 请求并发送请求体', async () => {
      const mockResponse = { success: true, id: 123 };
      mockFetch.mockResolvedValue(
        createMockResponse(true, 201, 'Created', mockResponse),
      );

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/users',
        bodyParams: [
          { key: 'name', valueType: 'fixed', fixedValue: 'John' },
          { key: 'email', valueType: 'fixed', fixedValue: 'john@example.com' },
        ],
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(201);
      expect(result.outputData.data).toBe(JSON.stringify(mockResponse));

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].method).toBe('POST');
      expect(JSON.parse(fetchCall[1].body)).toEqual({
        name: 'John',
        email: 'john@example.com',
      });
    });

    it('应该正确处理嵌套的请求体数据', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/data',
        bodyParams: [
          { key: 'user.name', valueType: 'fixed', fixedValue: 'Test' },
          { key: 'user.age', valueType: 'fixed', fixedValue: '25' },
        ],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(JSON.parse(fetchCall[1].body)).toEqual({
        'user.name': 'Test',
        'user.age': '25',
      });
    });
  });

  describe('PUT/PATCH/DELETE 请求', () => {
    it('应该成功执行 PUT 请求', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', { updated: true }),
      );

      const context = createMockContext({
        method: 'PUT',
        url: 'https://api.example.com/users/1',
        bodyParams: [
          { key: 'name', valueType: 'fixed', fixedValue: 'Updated' },
        ],
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(200);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users/1',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify({ name: 'Updated' }),
        }),
      );
    });

    it('应该成功执行 PATCH 请求', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', { patched: true }),
      );

      const context = createMockContext({
        method: 'PATCH',
        url: 'https://api.example.com/users/1',
        bodyParams: [
          { key: 'status', valueType: 'fixed', fixedValue: 'active' },
        ],
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ method: 'PATCH' }),
      );
    });

    it('应该成功执行 DELETE 请求', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 204, 'No Content', ''),
      );

      const context = createMockContext({
        method: 'DELETE',
        url: 'https://api.example.com/users/1',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(204);
      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ method: 'DELETE' }),
      );
    });

    it('DELETE 请求不应包含请求体', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 204, 'No Content', ''),
      );

      const context = createMockContext({
        method: 'DELETE',
        url: 'https://api.example.com/users/1',
        bodyParams: [{ key: 'reason', valueType: 'fixed', fixedValue: 'test' }],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].body).toBeUndefined();
    });
  });

  describe('自定义 headers', () => {
    it('应该正确设置自定义 headers（JSON 字符串格式）', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headers: JSON.stringify({
          Authorization: 'Bearer token123',
          'X-Custom-Header': 'custom-value',
        }),
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers).toMatchObject({
        'Content-Type': 'application/json',
        Authorization: 'Bearer token123',
        'X-Custom-Header': 'custom-value',
      });
    });

    it('应该正确处理无效的 headers JSON', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headers: 'invalid-json',
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers).toMatchObject({
        'Content-Type': 'application/json',
      });
    });

    it('自定义 headers 应覆盖默认 Content-Type', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/data',
        headers: JSON.stringify({
          'Content-Type': 'text/plain',
        }),
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers['Content-Type']).toBe('text/plain');
    });
  });

  describe('请求超时', () => {
    it('应该在超时后中止请求', async () => {
      const abortError = new Error('The operation was aborted');
      abortError.name = 'AbortError';
      mockFetch.mockRejectedValue(abortError);

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/slow',
        timeout: 100,
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('aborted');
    });

    it('应该使用默认超时时间 30000ms', async () => {
      jest.useRealTimers();
      jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
      jest.spyOn(global, 'setTimeout');

      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });

      await executeHttpNode(context);

      expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 30000);
    });

    it('请求成功后应清除超时定时器', async () => {
      jest.useRealTimers();
      jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
      jest.spyOn(global, 'clearTimeout');

      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        timeout: 5000,
      });

      await executeHttpNode(context);

      expect(clearTimeout).toHaveBeenCalled();
    });
  });

  describe('变量引用解析（{{nodeId.field}} 格式）', () => {
    it('应该正确解析 URL 中的变量引用', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const outputCache = new Map();
      outputCache.set('node-1', { userId: '12345' });

      const context = createMockContext(
        {
          method: 'GET',
          url: 'https://api.example.com/users/{{node-1.userId}}',
        },
        outputCache,
      );

      await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users/12345',
        expect.any(Object),
      );
    });

    it('应该正确解析嵌套属性路径', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const outputCache = new Map();
      outputCache.set('node-1', {
        data: { user: { id: 'abc123' } },
      });

      const context = createMockContext(
        {
          method: 'GET',
          url: 'https://api.example.com/users/{{node-1.data.user.id}}',
        },
        outputCache,
      );

      await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users/abc123',
        expect.any(Object),
      );
    });

    it('应该正确解析 headers 中的变量引用', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const outputCache = new Map();
      outputCache.set('auth-node', { token: 'my-auth-token' });

      const context = createMockContext(
        {
          method: 'GET',
          url: 'https://api.example.com/data',
          headers: JSON.stringify({
            Authorization: 'Bearer {{auth-node.token}}',
          }),
        },
        outputCache,
      );

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers.Authorization).toBe('Bearer my-auth-token');
    });

    it('当节点不存在时应返回空字符串并记录错误日志', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext(
        {
          method: 'GET',
          url: 'https://api.example.com/users/{{non-existent.field}}',
        },
        new Map(),
      );

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users/',
        expect.any(Object),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'error',
          message: expect.stringContaining('无法解析变量引用'),
        }),
      );
    });

    it('当属性不存在时应返回空字符串并记录警告日志', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const outputCache = new Map();
      outputCache.set('node-1', { name: 'test' });

      const context = createMockContext(
        {
          method: 'GET',
          url: 'https://api.example.com/users/{{node-1.nonExistent}}',
        },
        outputCache,
      );

      const result = await executeHttpNode(context);

      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'warning',
          message: expect.stringContaining('不存在'),
        }),
      );
    });

    it('应该解析没有属性路径的变量引用', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const outputCache = new Map();
      outputCache.set('node-1', 'simple-value');

      const context = createMockContext(
        {
          method: 'GET',
          url: 'https://api.example.com/data?q={{node-1}}',
        },
        outputCache,
      );

      await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/data?q=simple-value',
        expect.any(Object),
      );
    });
  });

  describe('动态 bodyParams 和 headerParams', () => {
    it('应该正确处理动态 bodyParams', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const outputCache = new Map();
      outputCache.set('user-node', {
        name: 'Dynamic User',
        email: 'dynamic@example.com',
      });

      const context = createMockContext(
        {
          method: 'POST',
          url: 'https://api.example.com/users',
          bodyParams: [
            {
              key: 'name',
              valueType: 'dynamic',
              sourceNodeId: 'user-node',
              sourceFieldPath: 'name',
            },
            {
              key: 'email',
              valueType: 'dynamic',
              sourceNodeId: 'user-node',
              sourceFieldPath: 'email',
            },
          ],
        },
        outputCache,
      );

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(JSON.parse(fetchCall[1].body)).toEqual({
        name: 'Dynamic User',
        email: 'dynamic@example.com',
      });
    });

    it('应该正确处理动态 bodyParams 的嵌套属性', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const outputCache = new Map();
      outputCache.set('data-node', {
        user: { profile: { age: 30 } },
      });

      const context = createMockContext(
        {
          method: 'POST',
          url: 'https://api.example.com/data',
          bodyParams: [
            {
              key: 'age',
              valueType: 'dynamic',
              sourceNodeId: 'data-node',
              sourceFieldPath: 'user.profile.age',
            },
          ],
        },
        outputCache,
      );

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(JSON.parse(fetchCall[1].body)).toEqual({ age: 30 });
    });

    it('当动态 bodyParams 源节点不存在时应忽略该参数', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext(
        {
          method: 'POST',
          url: 'https://api.example.com/data',
          bodyParams: [
            {
              key: 'missing',
              valueType: 'dynamic',
              sourceNodeId: 'non-existent',
            },
          ],
        },
        new Map(),
      );

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(JSON.parse(fetchCall[1].body)).toEqual({});
    });

    it('应该正确处理动态 headerParams', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const outputCache = new Map();
      outputCache.set('auth-node', { accessToken: 'dynamic-token-123' });

      const context = createMockContext(
        {
          method: 'GET',
          url: 'https://api.example.com/data',
          headerParams: [
            {
              key: 'Authorization',
              valueType: 'dynamic',
              sourceNodeId: 'auth-node',
              sourceFieldPath: 'accessToken',
            },
          ],
        },
        outputCache,
      );

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers.Authorization).toBe('dynamic-token-123');
    });

    it('应该正确处理固定值 headerParams', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headerParams: [
          {
            key: 'X-API-Key',
            valueType: 'fixed',
            fixedValue: 'api-key-123',
          },
        ],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers['X-API-Key']).toBe('api-key-123');
    });

    it('headerParams 应与 headers 合并', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headers: JSON.stringify({
          'X-Request-ID': 'req-123',
        }),
        headerParams: [
          {
            key: 'X-Session-ID',
            valueType: 'fixed',
            fixedValue: 'session-456',
          },
        ],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers['X-Request-ID']).toBe('req-123');
      expect(fetchCall[1].headers['X-Session-ID']).toBe('session-456');
    });
  });

  describe('非 JSON 响应处理', () => {
    it('应该正确处理纯文本响应', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', 'Plain text response'),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/text',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toBe('Plain text response');
    });

    it('应该正确处理 HTML 响应', async () => {
      const htmlContent = '<html><body>Hello</body></html>';
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', htmlContent),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/page',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toBe(htmlContent);
    });

    it('应该正确处理空响应', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 204, 'No Content', ''),
      );

      const context = createMockContext({
        method: 'DELETE',
        url: 'https://api.example.com/resource/1',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toBe('');
    });

    it('应该正确处理 XML 响应', async () => {
      const xmlContent = '<?xml version="1.0"?><root><item>test</item></root>';
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', xmlContent),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/xml',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toBe(xmlContent);
    });
  });

  describe('错误处理', () => {
    it('应该正确处理网络错误', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
      expect(result.outputData).toBeUndefined();
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'error',
          message: 'Network error',
        }),
      );
    });

    it('应该优雅处理 404 响应（不中断工作流）', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 404, 'Not Found', {
          error: 'Resource not found',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/nonexistent',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(404);
      expect(result.outputData.statusText).toBe('Not Found');
      expect(result.outputData.data).toBe(
        JSON.stringify({ error: 'Resource not found' }),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'warning',
          message: expect.stringContaining('HTTP错误状态码 404'),
        }),
      );
    });

    it('应该优雅处理 500 响应（不中断工作流）', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 500, 'Internal Server Error', {
          error: 'Server error',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/error',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(500);
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'warning',
          message: expect.stringContaining('HTTP错误状态码 500'),
        }),
      );
    });

    it('应该优雅处理 401 未授权响应（不中断工作流）', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 401, 'Unauthorized', {
          message: 'Invalid credentials',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/protected',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(401);
    });

    it('应该优雅处理 403 禁止访问响应（不中断工作流）', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 403, 'Forbidden', {
          message: 'Access denied',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/forbidden',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(403);
    });

    it('应该优雅处理 400 Bad Request 响应', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 400, 'Bad Request', {
          message: 'Invalid request',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/bad-request',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(400);
    });

    it('应该优雅处理 502 Bad Gateway 响应', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 502, 'Bad Gateway', {
          message: 'Bad gateway',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/bad-gateway',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(502);
    });

    it('应该优雅处理 503 Service Unavailable 响应', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 503, 'Service Unavailable', {
          message: 'Service unavailable',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/unavailable',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(503);
    });

    it('HTTP错误响应应返回完整的响应信息（data、status、headers）', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(
          false,
          404,
          'Not Found',
          { error: 'Not found' },
          { 'x-request-id': 'req-123', 'x-error-code': 'NOT_FOUND' },
        ),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/notfound',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(404);
      expect(result.outputData.statusText).toBe('Not Found');
      expect(result.outputData.data).toBe(
        JSON.stringify({ error: 'Not found' }),
      );
      expect(result.outputData.headers['x-request-id']).toBe('req-123');
      expect(result.outputData.headers['x-error-code']).toBe('NOT_FOUND');
    });

    it('应该正确处理非 Error 类型的异常', async () => {
      mockFetch.mockRejectedValue('String error');

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toBe('String error');
    });

    it('错误情况下也应清除超时定时器', async () => {
      jest.useRealTimers();
      jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
      jest.spyOn(global, 'clearTimeout');

      mockFetch.mockRejectedValue(new Error('Test error'));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        timeout: 5000,
      });

      await executeHttpNode(context);

      expect(clearTimeout).toHaveBeenCalled();
    });
  });

  describe('日志记录', () => {
    it('应该记录成功的请求日志', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', { data: 'test' }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });
      context.nodeText = '获取数据';

      const result = await executeHttpNode(context);

      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'info',
          message: expect.stringContaining('200 OK'),
        }),
      );
    });

    it('应该记录响应头信息', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(
          true,
          200,
          'OK',
          {},
          {
            'x-request-id': 'req-123',
            'x-rate-limit': '100',
          },
        ),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });

      const result = await executeHttpNode(context);

      expect(result.outputData.headers['x-request-id']).toBe('req-123');
      expect(result.outputData.headers['x-rate-limit']).toBe('100');
    });

    it('应该记录请求耗时', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });

      const result = await executeHttpNode(context);

      expect(result.outputData.duration).toBeDefined();
      expect(typeof result.outputData.duration).toBe('number');
    });
  });

  describe('边界情况', () => {
    it('应该正确处理空的 bodyParams', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/data',
        bodyParams: [],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].body).toBeUndefined();
    });

    it('应该正确处理空的 headerParams', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headerParams: [],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers).toBeDefined();
    });

    it('应该正确处理 bodyParams 中空 key', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/data',
        bodyParams: [
          { key: '', valueType: 'fixed', fixedValue: 'test' },
          { key: 'valid', valueType: 'fixed', fixedValue: 'value' },
        ],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(JSON.parse(fetchCall[1].body)).toEqual({ valid: 'value' });
    });

    it('应该正确处理 headerParams 中空 key', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headerParams: [
          { key: '', valueType: 'fixed', fixedValue: 'test' },
          { key: 'X-Valid', valueType: 'fixed', fixedValue: 'value' },
        ],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers['X-Valid']).toBe('value');
    });

    it('应该正确处理固定值 bodyParams 的空值', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/data',
        bodyParams: [{ key: 'empty', valueType: 'fixed' }],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(JSON.parse(fetchCall[1].body)).toEqual({ empty: '' });
    });

    it('应该正确处理固定值 headerParams 的空值', async () => {
      mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headerParams: [{ key: 'X-Empty', valueType: 'fixed' }],
      });

      await executeHttpNode(context);

      const fetchCall = mockFetch.mock.calls[0];
      expect(fetchCall[1].headers['X-Empty']).toBe('');
    });
  });

  describe('鉴权参数 (authParams)', () => {
    describe('Header 位置鉴权参数', () => {
      it('应该正确处理固定值 Header 鉴权参数', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
          authParams: [
            {
              id: 'auth-1',
              key: 'Authorization',
              location: 'header',
              valueType: 'fixed',
              fixedValue: 'Bearer token123',
            },
          ],
        });

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers.Authorization).toBe('Bearer token123');
      });

      it('应该正确处理动态值 Header 鉴权参数', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const outputCache = new Map();
        outputCache.set('auth-node', { accessToken: 'dynamic-token-456' });

        const context = createMockContext(
          {
            method: 'GET',
            url: 'https://api.example.com/data',
            authParams: [
              {
                id: 'auth-1',
                key: 'Authorization',
                location: 'header',
                valueType: 'node',
                sourceNodeId: 'auth-node',
                sourceFieldPath: 'accessToken',
              },
            ],
          },
          outputCache,
        );

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers.Authorization).toBe('dynamic-token-456');
      });

      it('应该正确处理动态值 Header 鉴权参数的嵌套属性', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const outputCache = new Map();
        outputCache.set('auth-node', {
          credentials: { token: 'nested-token-789' },
        });

        const context = createMockContext(
          {
            method: 'GET',
            url: 'https://api.example.com/data',
            authParams: [
              {
                id: 'auth-1',
                key: 'X-API-Key',
                location: 'header',
                valueType: 'node',
                sourceNodeId: 'auth-node',
                sourceFieldPath: 'credentials.token',
              },
            ],
          },
          outputCache,
        );

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers['X-API-Key']).toBe('nested-token-789');
      });

      it('应该正确处理固定值中的变量引用', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const outputCache = new Map();
        outputCache.set('auth-node', { token: 'my-token' });

        const context = createMockContext(
          {
            method: 'GET',
            url: 'https://api.example.com/data',
            authParams: [
              {
                id: 'auth-1',
                key: 'Authorization',
                location: 'header',
                valueType: 'fixed',
                fixedValue: 'Bearer {{auth-node.token}}',
              },
            ],
          },
          outputCache,
        );

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers.Authorization).toBe('Bearer my-token');
      });
    });

    describe('Query 位置鉴权参数', () => {
      it('应该正确处理固定值 Query 鉴权参数', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
          authParams: [
            {
              id: 'auth-1',
              key: 'api_key',
              location: 'query',
              valueType: 'fixed',
              fixedValue: 'key123',
            },
          ],
        });

        await executeHttpNode(context);

        expect(mockFetch).toHaveBeenCalledWith(
          'https://api.example.com/data?api_key=key123',
          expect.any(Object),
        );
      });

      it('应该正确处理动态值 Query 鉴权参数', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const outputCache = new Map();
        outputCache.set('auth-node', { apiKey: 'dynamic-key-456' });

        const context = createMockContext(
          {
            method: 'GET',
            url: 'https://api.example.com/data',
            authParams: [
              {
                id: 'auth-1',
                key: 'api_key',
                location: 'query',
                valueType: 'node',
                sourceNodeId: 'auth-node',
                sourceFieldPath: 'apiKey',
              },
            ],
          },
          outputCache,
        );

        await executeHttpNode(context);

        expect(mockFetch).toHaveBeenCalledWith(
          'https://api.example.com/data?api_key=dynamic-key-456',
          expect.any(Object),
        );
      });

      it('应该在 URL 已有查询参数时使用 & 连接', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data?foo=bar',
          authParams: [
            {
              id: 'auth-1',
              key: 'api_key',
              location: 'query',
              valueType: 'fixed',
              fixedValue: 'key123',
            },
          ],
        });

        await executeHttpNode(context);

        expect(mockFetch).toHaveBeenCalledWith(
          'https://api.example.com/data?foo=bar&api_key=key123',
          expect.any(Object),
        );
      });

      it('应该正确处理多个 Query 鉴权参数', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
          authParams: [
            {
              id: 'auth-1',
              key: 'api_key',
              location: 'query',
              valueType: 'fixed',
              fixedValue: 'key123',
            },
            {
              id: 'auth-2',
              key: 'access_token',
              location: 'query',
              valueType: 'fixed',
              fixedValue: 'token456',
            },
          ],
        });

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[0]).toContain('api_key=key123');
        expect(fetchCall[0]).toContain('access_token=token456');
      });
    });

    describe('混合位置鉴权参数', () => {
      it('应该同时处理 Header 和 Query 位置的鉴权参数', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
          authParams: [
            {
              id: 'auth-1',
              key: 'Authorization',
              location: 'header',
              valueType: 'fixed',
              fixedValue: 'Bearer token123',
            },
            {
              id: 'auth-2',
              key: 'api_key',
              location: 'query',
              valueType: 'fixed',
              fixedValue: 'key456',
            },
          ],
        });

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers.Authorization).toBe('Bearer token123');
        expect(fetchCall[0]).toBe(
          'https://api.example.com/data?api_key=key456',
        );
      });
    });

    describe('边界条件和异常场景', () => {
      it('应该正确处理空 authParams 数组', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
          authParams: [],
        });

        await executeHttpNode(context);

        expect(mockFetch).toHaveBeenCalledWith(
          'https://api.example.com/data',
          expect.any(Object),
        );
      });

      it('应该正确处理 undefined authParams', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
        });

        await executeHttpNode(context);

        expect(mockFetch).toHaveBeenCalledWith(
          'https://api.example.com/data',
          expect.any(Object),
        );
      });

      it('动态值来源节点不存在时应使用空字符串', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext(
          {
            method: 'GET',
            url: 'https://api.example.com/data',
            authParams: [
              {
                id: 'auth-1',
                key: 'Authorization',
                location: 'header',
                valueType: 'node',
                sourceNodeId: 'non-existent-node',
              },
            ],
          },
          new Map(),
        );

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers.Authorization).toBe('');
      });

      it('动态值属性路径无效时应使用空字符串', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const outputCache = new Map();
        outputCache.set('auth-node', { otherField: 'value' });

        const context = createMockContext(
          {
            method: 'GET',
            url: 'https://api.example.com/data',
            authParams: [
              {
                id: 'auth-1',
                key: 'Authorization',
                location: 'header',
                valueType: 'node',
                sourceNodeId: 'auth-node',
                sourceFieldPath: 'nonExistentPath',
              },
            ],
          },
          outputCache,
        );

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers.Authorization).toBe('');
      });

      it('应该正确处理空 key 的鉴权参数', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
          authParams: [
            {
              id: 'auth-1',
              key: '',
              location: 'header',
              valueType: 'fixed',
              fixedValue: 'value',
            },
            {
              id: 'auth-2',
              key: 'X-Valid',
              location: 'header',
              valueType: 'fixed',
              fixedValue: 'valid-value',
            },
          ],
        });

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers['X-Valid']).toBe('valid-value');
      });

      it('应该正确处理固定值为空的鉴权参数', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
          authParams: [
            {
              id: 'auth-1',
              key: 'Authorization',
              location: 'header',
              valueType: 'fixed',
            },
          ],
        });

        await executeHttpNode(context);

        const fetchCall = mockFetch.mock.calls[0];
        expect(fetchCall[1].headers.Authorization).toBe('');
      });

      it('变量引用节点不存在时应记录错误日志', async () => {
        mockFetch.mockResolvedValue(createMockResponse(true, 200, 'OK', {}));

        const context = createMockContext(
          {
            method: 'GET',
            url: 'https://api.example.com/data',
            authParams: [
              {
                id: 'auth-1',
                key: 'Authorization',
                location: 'header',
                valueType: 'fixed',
                fixedValue: 'Bearer {{non-existent.token}}',
              },
            ],
          },
          new Map(),
        );

        const result = await executeHttpNode(context);

        expect(result.logs).toContainEqual(
          expect.objectContaining({
            level: 'error',
            message: expect.stringContaining('无法解析变量引用'),
          }),
        );
      });
    });
  });

  describe('重试功能', () => {
    it('HTTP错误状态码不应触发重试（404）', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 404, 'Not Found', {
          error: 'Not found',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(404);
    });

    it('HTTP错误状态码不应触发重试（500）', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(false, 500, 'Internal Server Error', {
          error: 'Server error',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(500);
    });

    it('当请求成功时不应重试', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', { data: 'test' }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 3,
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
    });

    it('网络错误时应该重试', async () => {
      mockFetch
        .mockRejectedValueOnce(new Error('Network error'))
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(
          createMockResponse(true, 200, 'OK', { data: 'success' }),
        );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 3,
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(200);
    });

    it('网络错误重试成功后应返回成功结果', async () => {
      mockFetch
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(
          createMockResponse(true, 200, 'OK', { data: 'success' }),
        );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 3,
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(200);
    });

    it('应该记录网络错误重试日志', async () => {
      mockFetch
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(
          createMockResponse(true, 200, 'OK', { data: 'success' }),
        );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'warning',
          message: expect.stringContaining('准备重试'),
        }),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'info',
          message: expect.stringContaining('Attempt 2/3'),
        }),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'info',
          message: expect.stringContaining('成功（共2次尝试）'),
        }),
      );
    });

    it('所有网络错误重试失败后应返回错误', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
      expect(result.outputData).toBeUndefined();
    });

    it('应该记录所有网络错误重试失败的详细日志', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'warning',
          message: expect.stringContaining('Attempt 1/3'),
        }),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'warning',
          message: expect.stringContaining('Attempt 2/3'),
        }),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'warning',
          message: expect.stringContaining('Attempt 3/3'),
        }),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'error',
          message: expect.stringContaining('所有请求尝试均失败（共3次尝试）'),
        }),
      );
    });

    it('应该记录首次请求成功的日志', async () => {
      mockFetch.mockResolvedValue(
        createMockResponse(true, 200, 'OK', { data: 'success' }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'info',
          message: expect.stringContaining('Attempt 1/3'),
        }),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'info',
          message: expect.stringContaining('成功（第1次尝试）'),
        }),
      );
    });

    it('应该记录每次尝试的响应时间', async () => {
      mockFetch
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(
          createMockResponse(true, 200, 'OK', { data: 'success' }),
        );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      const attemptLogs = result.logs.filter((log) =>
        log.message.includes('Attempt'),
      );
      expect(attemptLogs.length).toBeGreaterThanOrEqual(2);
      attemptLogs.forEach((log) => {
        expect(log.message).toMatch(/\(\d+ms\)/);
      });
    });

    it('应该使用默认重试次数0', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(false);
    });

    it('应该正确处理负数重试次数（视为0）', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: -5,
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(false);
    });

    it('应该正确处理非整数重试次数（向下取整）', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2.7,
      });

      const result = await executeHttpNode(context);

      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(result.success).toBe(false);
    });
  });
});
