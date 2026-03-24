import { Logger } from '@nestjs/common';
import { AxiosInstance, AxiosResponse, AxiosError } from 'axios';

const logger = new Logger('HttpResponseInterceptor');

export function setupResponseInterceptor(instance: AxiosInstance): void {
  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      const duration = response.config.metadata
        ? Date.now() - response.config.metadata.startTime
        : 0;

      logger.log(
        `[HTTP] ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status} (${duration}ms)`,
      );

      return response;
    },
    (error: AxiosError) => {
      if (error.config?.metadata) {
        const duration = Date.now() - error.config.metadata.startTime;
        logger.error(
          `[HTTP Error] ${error.config.method?.toUpperCase()} ${error.config.url} - ${error.response?.status || 'N/A'} (${duration}ms)`,
        );
      }

      return Promise.reject(error);
    },
  );
}
