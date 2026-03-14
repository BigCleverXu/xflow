import { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { v4 as uuidv4 } from 'uuid';

export interface RequestMetadata {
  requestId: string;
  startTime: number;
  timestamp: string;
}

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    metadata?: RequestMetadata;
  }
}

export function setupRequestInterceptor(instance: AxiosInstance): void {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      config.metadata = {
        requestId: uuidv4(),
        startTime: Date.now(),
        timestamp: new Date().toISOString(),
      };

      config.headers['X-Request-ID'] = config.metadata.requestId;

      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
  );
}
