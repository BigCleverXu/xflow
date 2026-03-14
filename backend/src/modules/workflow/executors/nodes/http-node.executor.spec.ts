import { executeHttpNode } from './http-node.executor';
import type { NodeExecutionContext } from '@/modules/workflow/executors/node-executor.interface';

const mockAxiosRequest = jest.fn();

jest.mock('@/common/http-client/http-client.factory', () => ({
  HttpClientFactory: {
    create: jest.fn(() => ({
      request: mockAxiosRequest,
      interceptors: {
        request: { use: jest.fn() },
        response: { use: jest.fn() },
      },
    })),
  },
}));

jest.mock('@/common/http-client/retry', () => ({
  setupRetryStrategy: jest.fn(),
}));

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

  const createMockAxiosResponse = (
    status: number,
    statusText: string,
    data: any,
    headers: Record<string, string> = {},
  ) => ({
    status,
    statusText,
    data,
    headers,
    config: {},
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET 请求成功', () => {
    it('应该成功执行 GET 请求并返回数据', async () => {
      const mockResponse = { id: 1, name: 'test' };
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', mockResponse, {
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
      expect(mockAxiosRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'get',
          url: 'https://api.example.com/users',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        }),
      );
    });

    it('应该使用默认 URL 当未提供时', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

      const context = createMockContext({
        method: 'GET',
      });

      await executeHttpNode(context);

      expect(mockAxiosRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          url: 'https://api.example.com',
        }),
      );
    });
  });

  describe('POST 请求成功（带请求体）', () => {
    it('应该成功执行 POST 请求并发送请求体', async () => {
      const mockResponse = { success: true, id: 123 };
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(201, 'Created', mockResponse),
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

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.method).toBe('post');
      expect(requestCall.data).toEqual({
        name: 'John',
        email: 'john@example.com',
      });
    });
  });

  describe('PUT/PATCH/DELETE 请求', () => {
    it('应该成功执行 PUT 请求', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', { updated: true }),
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
      expect(mockAxiosRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'put',
          data: { name: 'Updated' },
        }),
      );
    });

    it('应该成功执行 DELETE 请求', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(204, 'No Content', ''),
      );

      const context = createMockContext({
        method: 'DELETE',
        url: 'https://api.example.com/users/1',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(204);
      expect(mockAxiosRequest).toHaveBeenCalledWith(
        expect.objectContaining({ method: 'delete' }),
      );
    });
  });

  describe('自定义 headers', () => {
    it('应该正确设置自定义 headers（JSON 字符串格式）', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headers: JSON.stringify({
          Authorization: 'Bearer token123',
          'X-Custom-Header': 'custom-value',
        }),
      });

      await executeHttpNode(context);

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.headers).toMatchObject({
        'Content-Type': 'application/json',
        Authorization: 'Bearer token123',
        'X-Custom-Header': 'custom-value',
      });
    });

    it('应该正确处理无效的 headers JSON', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        headers: 'invalid-json',
      });

      await executeHttpNode(context);

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.headers).toMatchObject({
        'Content-Type': 'application/json',
      });
    });
  });

  describe('变量引用解析（{{nodeId.field}} 格式）', () => {
    it('应该正确解析 URL 中的变量引用', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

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

      expect(mockAxiosRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          url: 'https://api.example.com/users/12345',
        }),
      );
    });

    it('应该正确解析嵌套属性路径', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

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

      expect(mockAxiosRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          url: 'https://api.example.com/users/abc123',
        }),
      );
    });

    it('应该正确解析 headers 中的变量引用', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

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

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.headers.Authorization).toBe('Bearer my-auth-token');
    });

    it('当节点不存在时应返回空字符串并记录错误日志', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

      const context = createMockContext(
        {
          method: 'GET',
          url: 'https://api.example.com/users/{{non-existent.field}}',
        },
        new Map(),
      );

      const result = await executeHttpNode(context);

      expect(mockAxiosRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          url: 'https://api.example.com/users/',
        }),
      );
      expect(result.logs).toContainEqual(
        expect.objectContaining({
          level: 'error',
          message: expect.stringContaining('无法解析变量引用'),
        }),
      );
    });
  });

  describe('动态 bodyParams 和 headerParams', () => {
    it('应该正确处理动态 bodyParams', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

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

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.data).toEqual({
        name: 'Dynamic User',
        email: 'dynamic@example.com',
      });
    });

    it('应该正确处理动态 headerParams', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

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

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.headers.Authorization).toBe('dynamic-token-123');
    });

    it('应该正确处理固定值 headerParams', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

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

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.headers['X-API-Key']).toBe('api-key-123');
    });
  });

  describe('非 JSON 响应处理', () => {
    it('应该正确处理纯文本响应', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', 'Plain text response'),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/text',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toBe('Plain text response');
    });

    it('应该正确处理空响应', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(204, 'No Content', ''),
      );

      const context = createMockContext({
        method: 'DELETE',
        url: 'https://api.example.com/resource/1',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toBe('');
    });
  });

  describe('错误处理', () => {
    it('应该正确处理网络错误', async () => {
      const networkError = new Error('Network error') as any;
      networkError.code = 'ECONNABORTED';
      mockAxiosRequest.mockRejectedValue(networkError);

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });

      const result = await executeHttpNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.outputData).toBeUndefined();
    });

    it('应该优雅处理 404 响应（不中断工作流）', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(404, 'Not Found', {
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
    });

    it('应该优雅处理 500 响应（不中断工作流）', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(500, 'Internal Server Error', {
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
    });

    it('应该优雅处理 401 未授权响应（不中断工作流）', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(401, 'Unauthorized', {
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
  });

  describe('日志记录', () => {
    it('应该记录成功的请求日志', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', { data: 'test' }),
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
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(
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
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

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
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/data',
        bodyParams: [],
      });

      await executeHttpNode(context);

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.data).toBeUndefined();
    });

    it('应该正确处理 bodyParams 中空 key', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', {}),
      );

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/data',
        bodyParams: [
          { key: '', valueType: 'fixed', fixedValue: 'test' },
          { key: 'valid', valueType: 'fixed', fixedValue: 'value' },
        ],
      });

      await executeHttpNode(context);

      const requestCall = mockAxiosRequest.mock.calls[0][0];
      expect(requestCall.data).toEqual({ valid: 'value' });
    });
  });

  describe('鉴权参数 (authParams)', () => {
    describe('Header 位置鉴权参数', () => {
      it('应该正确处理固定值 Header 鉴权参数', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        const requestCall = mockAxiosRequest.mock.calls[0][0];
        expect(requestCall.headers.Authorization).toBe('Bearer token123');
      });

      it('应该正确处理动态值 Header 鉴权参数', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        const requestCall = mockAxiosRequest.mock.calls[0][0];
        expect(requestCall.headers.Authorization).toBe('dynamic-token-456');
      });

      it('应该正确处理固定值中的变量引用', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        const requestCall = mockAxiosRequest.mock.calls[0][0];
        expect(requestCall.headers.Authorization).toBe('Bearer my-token');
      });
    });

    describe('Query 位置鉴权参数', () => {
      it('应该正确处理固定值 Query 鉴权参数', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        expect(mockAxiosRequest).toHaveBeenCalledWith(
          expect.objectContaining({
            url: 'https://api.example.com/data?api_key=key123',
          }),
        );
      });

      it('应该正确处理动态值 Query 鉴权参数', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        expect(mockAxiosRequest).toHaveBeenCalledWith(
          expect.objectContaining({
            url: 'https://api.example.com/data?api_key=dynamic-key-456',
          }),
        );
      });

      it('应该在 URL 已有查询参数时使用 & 连接', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        expect(mockAxiosRequest).toHaveBeenCalledWith(
          expect.objectContaining({
            url: 'https://api.example.com/data?foo=bar&api_key=key123',
          }),
        );
      });

      it('应该正确处理多个 Query 鉴权参数', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        const requestCall = mockAxiosRequest.mock.calls[0][0];
        expect(requestCall.url).toContain('api_key=key123');
        expect(requestCall.url).toContain('access_token=token456');
      });
    });

    describe('混合位置鉴权参数', () => {
      it('应该同时处理 Header 和 Query 位置的鉴权参数', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        const requestCall = mockAxiosRequest.mock.calls[0][0];
        expect(requestCall.headers.Authorization).toBe('Bearer token123');
        expect(requestCall.url).toBe(
          'https://api.example.com/data?api_key=key456',
        );
      });
    });

    describe('边界条件和异常场景', () => {
      it('应该正确处理空 authParams 数组', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
          authParams: [],
        });

        await executeHttpNode(context);

        expect(mockAxiosRequest).toHaveBeenCalledWith(
          expect.objectContaining({
            url: 'https://api.example.com/data',
          }),
        );
      });

      it('应该正确处理 undefined authParams', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

        const context = createMockContext({
          method: 'GET',
          url: 'https://api.example.com/data',
        });

        await executeHttpNode(context);

        expect(mockAxiosRequest).toHaveBeenCalledWith(
          expect.objectContaining({
            url: 'https://api.example.com/data',
          }),
        );
      });

      it('动态值来源节点不存在时应使用空字符串', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        const requestCall = mockAxiosRequest.mock.calls[0][0];
        expect(requestCall.headers.Authorization).toBe('');
      });

      it('应该正确处理空 key 的鉴权参数', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        const requestCall = mockAxiosRequest.mock.calls[0][0];
        expect(requestCall.headers['X-Valid']).toBe('valid-value');
      });

      it('应该正确处理固定值为空的鉴权参数', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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

        const requestCall = mockAxiosRequest.mock.calls[0][0];
        expect(requestCall.headers.Authorization).toBe('');
      });

      it('变量引用节点不存在时应记录错误日志', async () => {
        mockAxiosRequest.mockResolvedValue(
          createMockAxiosResponse(200, 'OK', {}),
        );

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
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(404, 'Not Found', {
          error: 'Not found',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      expect(mockAxiosRequest).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(404);
    });

    it('HTTP错误状态码不应触发重试（500）', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(500, 'Internal Server Error', {
          error: 'Server error',
        }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2,
      });

      const result = await executeHttpNode(context);

      expect(mockAxiosRequest).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
      expect(result.outputData.status).toBe(500);
    });

    it('当请求成功时不应重试', async () => {
      mockAxiosRequest.mockResolvedValue(
        createMockAxiosResponse(200, 'OK', { data: 'test' }),
      );

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 3,
      });

      const result = await executeHttpNode(context);

      expect(mockAxiosRequest).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
    });

    it('应该使用默认重试次数0', async () => {
      const networkError = new Error('Network error') as any;
      networkError.code = 'ECONNABORTED';
      mockAxiosRequest.mockRejectedValue(networkError);

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
      });

      const result = await executeHttpNode(context);

      expect(mockAxiosRequest).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(false);
    });

    it('应该正确处理负数重试次数（视为0）', async () => {
      const networkError = new Error('Network error') as any;
      networkError.code = 'ECONNABORTED';
      mockAxiosRequest.mockRejectedValue(networkError);

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: -5,
      });

      const result = await executeHttpNode(context);

      expect(mockAxiosRequest).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(false);
    });

    it('应该正确处理非整数重试次数（向下取整）', async () => {
      const networkError = new Error('Network error') as any;
      networkError.code = 'ECONNABORTED';
      mockAxiosRequest.mockRejectedValue(networkError);

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/data',
        retry: 2.7,
      });

      const result = await executeHttpNode(context);

      expect(mockAxiosRequest).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(false);
    });
  });
});
