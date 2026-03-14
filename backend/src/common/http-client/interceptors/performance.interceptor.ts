import { AxiosInstance, AxiosResponse } from 'axios';

export interface PerformanceMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
}

export class PerformanceInterceptor {
  private metrics: PerformanceMetrics = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    averageResponseTime: 0,
    minResponseTime: Infinity,
    maxResponseTime: 0,
  };

  private responseTimes: number[] = [];

  setup(instance: AxiosInstance): void {
    instance.interceptors.response.use(
      (response: AxiosResponse) => {
        this.recordSuccess(response);
        return response;
      },
      (error) => {
        this.recordFailure(error);
        return Promise.reject(error);
      },
    );
  }

  private recordSuccess(response: AxiosResponse): void {
    if (response.config.metadata) {
      const duration = Date.now() - response.config.metadata.startTime;
      this.metrics.totalRequests++;
      this.metrics.successfulRequests++;
      this.responseTimes.push(duration);
      this.updateMetrics();
    }
  }

  private recordFailure(error: any): void {
    this.metrics.totalRequests++;
    this.metrics.failedRequests++;
    if (error.config?.metadata) {
      const duration = Date.now() - error.config.metadata.startTime;
      this.responseTimes.push(duration);
      this.updateMetrics();
    }
  }

  private updateMetrics(): void {
    if (this.responseTimes.length > 0) {
      this.metrics.averageResponseTime =
        this.responseTimes.reduce((a, b) => a + b, 0) /
        this.responseTimes.length;
      this.metrics.minResponseTime = Math.min(...this.responseTimes);
      this.metrics.maxResponseTime = Math.max(...this.responseTimes);
    }
  }

  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  reset(): void {
    this.metrics = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      minResponseTime: Infinity,
      maxResponseTime: 0,
    };
    this.responseTimes = [];
  }
}
