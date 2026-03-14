/**
 * HTTP客户端配置接口定义
 */

/**
 * 连接池配置接口
 */
export interface ConnectionPoolConfig {
  /** 最大套接字数量 */
  maxSockets: number;
  /** 最大空闲套接字数量 */
  maxFreeSockets: number;
  /** 是否启用Keep-Alive */
  keepAlive: boolean;
  /** Keep-Alive心跳间隔(毫秒) */
  keepAliveMsecs: number;
  /** 连接超时时间(毫秒) */
  timeout: number;
}

/**
 * 重试配置接口
 */
export interface RetryConfig {
  /** 重试次数 */
  retries: number;
  /** 重试延迟(毫秒) */
  retryDelay: number;
  /** 重试条件判断函数 */
  retryCondition: (error: any) => boolean;
}

/**
 * HTTP客户端配置接口
 */
export interface HttpClientConfig {
  /** 基础URL */
  baseURL?: string;
  /** 请求超时时间(毫秒) */
  timeout: number;
  /** 最大重定向次数 */
  maxRedirects: number;
  /** 最大响应内容长度(字节) */
  maxContentLength: number;
  /** 连接池配置 */
  connectionPool: ConnectionPoolConfig;
  /** 重试配置 */
  retry: RetryConfig;
}
