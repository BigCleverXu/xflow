import { HttpClientConfig } from '@/common/http-client/http-client.config';

/**
 * 默认HTTP客户端配置
 * 支持环境变量覆盖
 */
export const DEFAULT_HTTP_CLIENT_CONFIG: HttpClientConfig = {
  baseURL: process.env.HTTP_CLIENT_BASE_URL,
  timeout: parseInt(process.env.HTTP_CLIENT_TIMEOUT || '30000', 10),
  maxRedirects: parseInt(process.env.HTTP_CLIENT_MAX_REDIRECTS || '5', 10),
  maxContentLength: parseInt(
    process.env.HTTP_CLIENT_MAX_CONTENT_LENGTH || String(50 * 1024 * 1024),
    10,
  ),
  connectionPool: {
    maxSockets: parseInt(process.env.HTTP_CLIENT_MAX_SOCKETS || '50', 10),
    maxFreeSockets: parseInt(
      process.env.HTTP_CLIENT_MAX_FREE_SOCKETS || '10',
      10,
    ),
    keepAlive: process.env.HTTP_CLIENT_KEEP_ALIVE !== 'false',
    keepAliveMsecs: parseInt(
      process.env.HTTP_CLIENT_KEEP_ALIVE_MSECS || '1000',
      10,
    ),
    timeout: parseInt(process.env.HTTP_CLIENT_POOL_TIMEOUT || '60000', 10),
  },
  retry: {
    retries: parseInt(process.env.HTTP_CLIENT_RETRIES || '3', 10),
    retryDelay: parseInt(process.env.HTTP_CLIENT_RETRY_DELAY || '1000', 10),
    retryCondition: (error: any) => {
      return !error.response || error.response.status >= 500;
    },
  },
};
