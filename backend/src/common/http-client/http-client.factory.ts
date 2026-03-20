import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import * as http from 'http';
import * as https from 'https';
import { HttpClientConfig } from '@/common/http-client/http-client.config';

/**
 * HTTP客户端工厂类
 * 用于创建配置好的Axios实例
 * 支持单例模式，避免重复创建连接
 */
export class HttpClientFactory {
  private static instanceCache = new Map<string, AxiosInstance>();

  private static generateCacheKey(config: HttpClientConfig): string {
    return JSON.stringify({
      baseURL: config.baseURL || '',
      timeout: config.timeout,
      maxRedirects: config.maxRedirects,
      maxContentLength: config.maxContentLength,
      connectionPool: config.connectionPool,
    });
  }

  /**
   * 获取HTTP客户端实例（单例模式）
   * 相同配置的请求会复用同一实例
   * @param config HTTP客户端配置
   * @returns Axios实例
   */
  static getInstance(config: HttpClientConfig): AxiosInstance {
    const key = this.generateCacheKey(config);

    if (!this.instanceCache.has(key)) {
      const instance = this.create(config);
      this.instanceCache.set(key, instance);
    }

    return this.instanceCache.get(key)!;
  }

  /**
   * 创建HTTP客户端实例
   * @param config HTTP客户端配置
   * @returns Axios实例
   */
  static create(config: HttpClientConfig): AxiosInstance {
    const axiosConfig: AxiosRequestConfig = {
      timeout: config.timeout,
      maxRedirects: config.maxRedirects,
      maxContentLength: config.maxContentLength,
    };

    if (config.baseURL) {
      axiosConfig.baseURL = config.baseURL;
    }

    const httpAgent = new http.Agent({
      keepAlive: config.connectionPool.keepAlive,
      maxSockets: config.connectionPool.maxSockets,
      maxFreeSockets: config.connectionPool.maxFreeSockets,
      keepAliveMsecs: config.connectionPool.keepAliveMsecs,
      timeout: config.connectionPool.timeout,
    });

    const httpsAgent = new https.Agent({
      keepAlive: config.connectionPool.keepAlive,
      maxSockets: config.connectionPool.maxSockets,
      maxFreeSockets: config.connectionPool.maxFreeSockets,
      keepAliveMsecs: config.connectionPool.keepAliveMsecs,
      timeout: config.connectionPool.timeout,
    });

    axiosConfig.httpAgent = httpAgent;
    axiosConfig.httpsAgent = httpsAgent;

    const instance = axios.create(axiosConfig);

    return instance;
  }

  /**
   * 创建带重试功能的HTTP客户端实例（单例模式）
   * @param config HTTP客户端配置
   * @returns Axios实例
   */
  static getInstanceWithRetry(config: HttpClientConfig): AxiosInstance {
    const key = this.generateCacheKey(config) + '_retry';

    if (!this.instanceCache.has(key)) {
      const instance = this.createWithRetry(config);
      this.instanceCache.set(key, instance);
    }

    return this.instanceCache.get(key)!;
  }

  /**
   * 创建带重试功能的HTTP客户端实例
   * @param config HTTP客户端配置
   * @returns Axios实例
   */
  static createWithRetry(config: HttpClientConfig): AxiosInstance {
    const instance = this.create(config);

    instance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const { config: retryConfig } = error;

        if (!retryConfig) {
          return Promise.reject(error);
        }

        const retryCount = retryConfig.__retryCount || 0;

        if (
          retryCount >= config.retry.retries ||
          !config.retry.retryCondition(error)
        ) {
          return Promise.reject(error);
        }

        retryConfig.__retryCount = retryCount + 1;

        await new Promise((resolve) =>
          setTimeout(resolve, config.retry.retryDelay),
        );

        return instance(retryConfig);
      },
    );

    return instance;
  }
}
