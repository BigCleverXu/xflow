import axios, { AxiosInstance } from 'axios';
import * as http from 'http';
import * as https from 'https';

interface BenchmarkResult {
  name: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  requestsPerSecond: number;
  memoryUsage: {
    heapUsed: number;
    heapTotal: number;
    external: number;
  };
  p50: number;
  p90: number;
  p95: number;
  p99: number;
}

interface TestScenario {
  name: string;
  requests: number;
  concurrency: number;
}

class PerformanceBenchmark {
  private baseUrl: string;
  private testEndpoint: string;

  constructor(baseUrl: string = 'http://localhost:3000') {
    this.baseUrl = baseUrl;
    this.testEndpoint = `${baseUrl}/api/health`;
  }

  private getMemoryUsage() {
    const usage = process.memoryUsage();
    return {
      heapUsed: Math.round(usage.heapUsed / 1024 / 1024),
      heapTotal: Math.round(usage.heapTotal / 1024 / 1024),
      external: Math.round(usage.external / 1024 / 1024),
    };
  }

  private calculatePercentile(
    sortedTimes: number[],
    percentile: number,
  ): number {
    const index = Math.ceil((percentile / 100) * sortedTimes.length) - 1;
    return sortedTimes[Math.max(0, index)];
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async runConcurrentRequests(
    requestFn: () => Promise<number>,
    requests: number,
    concurrency: number,
  ): Promise<number[]> {
    const results: number[] = [];
    let index = 0;

    const executeNext = async (): Promise<void> => {
      while (index < requests) {
        const currentIndex = index++;
        const time = await requestFn();
        results[currentIndex] = time;
      }
    };

    const workers = Array(Math.min(concurrency, requests))
      .fill(null)
      .map(() => executeNext());

    await Promise.all(workers);
    return results;
  }

  async benchmarkFetch(
    url: string,
    requests: number,
    concurrency: number,
  ): Promise<BenchmarkResult> {
    const responseTimes: number[] = [];
    let successfulRequests = 0;
    let failedRequests = 0;
    const startTime = Date.now();

    const requestFn = async (): Promise<number> => {
      const reqStart = Date.now();
      try {
        const response = await fetch(url);
        const reqEnd = Date.now();
        const responseTime = reqEnd - reqStart;

        if (response.ok) {
          successfulRequests++;
        } else {
          failedRequests++;
        }

        return responseTime;
      } catch (error) {
        failedRequests++;
        return Date.now() - reqStart;
      }
    };

    const results = await this.runConcurrentRequests(
      requestFn,
      requests,
      concurrency,
    );
    responseTimes.push(...results);

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    const sortedTimes = [...responseTimes].sort((a, b) => a - b);

    return {
      name: 'Native Fetch',
      totalRequests: requests,
      successfulRequests,
      failedRequests,
      averageResponseTime:
        responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
      minResponseTime: Math.min(...responseTimes),
      maxResponseTime: Math.max(...responseTimes),
      requestsPerSecond: (requests / totalTime) * 1000,
      memoryUsage: this.getMemoryUsage(),
      p50: this.calculatePercentile(sortedTimes, 50),
      p90: this.calculatePercentile(sortedTimes, 90),
      p95: this.calculatePercentile(sortedTimes, 95),
      p99: this.calculatePercentile(sortedTimes, 99),
    };
  }

  async benchmarkAxios(
    url: string,
    requests: number,
    concurrency: number,
    useConnectionPool: boolean = true,
  ): Promise<BenchmarkResult> {
    const responseTimes: number[] = [];
    let successfulRequests = 0;
    let failedRequests = 0;
    const startTime = Date.now();

    let axiosInstance: AxiosInstance;

    if (useConnectionPool) {
      const httpAgent = new http.Agent({
        keepAlive: true,
        maxSockets: 100,
        maxFreeSockets: 10,
        keepAliveMsecs: 1000,
        timeout: 30000,
      });

      const httpsAgent = new https.Agent({
        keepAlive: true,
        maxSockets: 100,
        maxFreeSockets: 10,
        keepAliveMsecs: 1000,
        timeout: 30000,
      });

      axiosInstance = axios.create({
        httpAgent,
        httpsAgent,
        timeout: 30000,
      });
    } else {
      axiosInstance = axios.create({
        timeout: 30000,
      });
    }

    const requestFn = async (): Promise<number> => {
      const reqStart = Date.now();
      try {
        const response = await axiosInstance.get(url);
        const reqEnd = Date.now();
        const responseTime = reqEnd - reqStart;

        if (response.status >= 200 && response.status < 300) {
          successfulRequests++;
        } else {
          failedRequests++;
        }

        return responseTime;
      } catch (error) {
        failedRequests++;
        return Date.now() - reqStart;
      }
    };

    const results = await this.runConcurrentRequests(
      requestFn,
      requests,
      concurrency,
    );
    responseTimes.push(...results);

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    const sortedTimes = [...responseTimes].sort((a, b) => a - b);

    if (useConnectionPool) {
      const agent = axiosInstance.defaults.httpAgent as http.Agent;
      if (agent) {
        agent.destroy();
      }
    }

    return {
      name: useConnectionPool
        ? 'Axios (with Connection Pool)'
        : 'Axios (no Connection Pool)',
      totalRequests: requests,
      successfulRequests,
      failedRequests,
      averageResponseTime:
        responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
      minResponseTime: Math.min(...responseTimes),
      maxResponseTime: Math.max(...responseTimes),
      requestsPerSecond: (requests / totalTime) * 1000,
      memoryUsage: this.getMemoryUsage(),
      p50: this.calculatePercentile(sortedTimes, 50),
      p90: this.calculatePercentile(sortedTimes, 90),
      p95: this.calculatePercentile(sortedTimes, 95),
      p99: this.calculatePercentile(sortedTimes, 99),
    };
  }

  async runSingleRequestTest(): Promise<void> {
    console.log('\n' + '='.repeat(80));
    console.log('📊 单请求响应时间测试');
    console.log('='.repeat(80));

    const iterations = 100;
    const fetchTimes: number[] = [];
    const axiosTimes: number[] = [];

    console.log(`\n执行 ${iterations} 次单请求测试...`);

    for (let i = 0; i < iterations; i++) {
      const fetchStart = Date.now();
      await fetch(this.testEndpoint);
      fetchTimes.push(Date.now() - fetchStart);

      const axiosStart = Date.now();
      await axios.get(this.testEndpoint);
      axiosTimes.push(Date.now() - axiosStart);

      if ((i + 1) % 20 === 0) {
        console.log(`  进度: ${i + 1}/${iterations}`);
      }
    }

    const fetchAvg = fetchTimes.reduce((a, b) => a + b, 0) / fetchTimes.length;
    const axiosAvg = axiosTimes.reduce((a, b) => a + b, 0) / axiosTimes.length;

    console.log('\n结果:');
    console.log(`  Native Fetch 平均响应时间: ${fetchAvg.toFixed(2)}ms`);
    console.log(`  Axios 平均响应时间: ${axiosAvg.toFixed(2)}ms`);
    console.log(
      `  差异: ${(((axiosAvg - fetchAvg) / fetchAvg) * 100).toFixed(2)}%`,
    );
  }

  async runConcurrencyTest(): Promise<void> {
    console.log('\n' + '='.repeat(80));
    console.log('📊 并发处理能力测试');
    console.log('='.repeat(80));

    const scenarios: TestScenario[] = [
      { name: '低并发 (10)', requests: 100, concurrency: 10 },
      { name: '中并发 (50)', requests: 500, concurrency: 50 },
      { name: '高并发 (100)', requests: 1000, concurrency: 100 },
    ];

    for (const scenario of scenarios) {
      console.log(`\n--- ${scenario.name} ---`);
      console.log(
        `  请求数: ${scenario.requests}, 并发数: ${scenario.concurrency}`,
      );

      const fetchResult = await this.benchmarkFetch(
        this.testEndpoint,
        scenario.requests,
        scenario.concurrency,
      );

      await this.sleep(1000);

      const axiosResult = await this.benchmarkAxios(
        this.testEndpoint,
        scenario.requests,
        scenario.concurrency,
        true,
      );

      this.printComparison(fetchResult, axiosResult);

      await this.sleep(2000);
    }
  }

  async runMemoryTest(): Promise<void> {
    console.log('\n' + '='.repeat(80));
    console.log('📊 内存占用测试');
    console.log('='.repeat(80));

    const requests = 1000;
    const concurrency = 50;

    console.log(`\n执行 ${requests} 次请求后的内存占用对比...`);

    global.gc && global.gc();
    const initialMemory = this.getMemoryUsage();

    console.log('\n初始内存状态:');
    console.log(`  堆内存使用: ${initialMemory.heapUsed}MB`);
    console.log(`  堆内存总量: ${initialMemory.heapTotal}MB`);

    global.gc && global.gc();
    const fetchResult = await this.benchmarkFetch(
      this.testEndpoint,
      requests,
      concurrency,
    );

    await this.sleep(1000);

    global.gc && global.gc();
    const axiosResult = await this.benchmarkAxios(
      this.testEndpoint,
      requests,
      concurrency,
      true,
    );

    console.log('\n内存占用对比:');
    console.log(`\nNative Fetch:`);
    console.log(`  堆内存使用: ${fetchResult.memoryUsage.heapUsed}MB`);
    console.log(`  堆内存总量: ${fetchResult.memoryUsage.heapTotal}MB`);
    console.log(`  外部内存: ${fetchResult.memoryUsage.external}MB`);

    console.log(`\nAxios (with Connection Pool):`);
    console.log(`  堆内存使用: ${axiosResult.memoryUsage.heapUsed}MB`);
    console.log(`  堆内存总量: ${axiosResult.memoryUsage.heapTotal}MB`);
    console.log(`  外部内存: ${axiosResult.memoryUsage.external}MB`);
  }

  async runConnectionPoolTest(): Promise<void> {
    console.log('\n' + '='.repeat(80));
    console.log('📊 连接池效果测试');
    console.log('='.repeat(80));

    const requests = 500;
    const concurrency = 50;

    console.log(`\n执行 ${requests} 次请求，对比连接池效果...`);

    const axiosNoPool = await this.benchmarkAxios(
      this.testEndpoint,
      requests,
      concurrency,
      false,
    );

    await this.sleep(2000);

    const axiosWithPool = await this.benchmarkAxios(
      this.testEndpoint,
      requests,
      concurrency,
      true,
    );

    console.log('\n连接池效果对比:');
    this.printComparison(axiosNoPool, axiosWithPool);

    const improvement =
      ((axiosNoPool.averageResponseTime - axiosWithPool.averageResponseTime) /
        axiosNoPool.averageResponseTime) *
      100;
    console.log(`\n性能提升: ${improvement.toFixed(2)}%`);
  }

  private printComparison(
    result1: BenchmarkResult,
    result2: BenchmarkResult,
  ): void {
    console.log(
      '\n┌─────────────────────────────────────────────────────────────────────┐',
    );
    console.log(
      '│ 指标                    │ Fetch           │ Axios           │ 差异   │',
    );
    console.log(
      '├─────────────────────────────────────────────────────────────────────┤',
    );

    const metrics = [
      {
        name: '平均响应时间',
        value1: result1.averageResponseTime.toFixed(2) + 'ms',
        value2: result2.averageResponseTime.toFixed(2) + 'ms',
      },
      {
        name: '最小响应时间',
        value1: result1.minResponseTime + 'ms',
        value2: result2.minResponseTime + 'ms',
      },
      {
        name: '最大响应时间',
        value1: result1.maxResponseTime + 'ms',
        value2: result2.maxResponseTime + 'ms',
      },
      {
        name: 'P50 响应时间',
        value1: result1.p50.toFixed(2) + 'ms',
        value2: result2.p50.toFixed(2) + 'ms',
      },
      {
        name: 'P90 响应时间',
        value1: result1.p90.toFixed(2) + 'ms',
        value2: result2.p90.toFixed(2) + 'ms',
      },
      {
        name: 'P95 响应时间',
        value1: result1.p95.toFixed(2) + 'ms',
        value2: result2.p95.toFixed(2) + 'ms',
      },
      {
        name: 'P99 响应时间',
        value1: result1.p99.toFixed(2) + 'ms',
        value2: result2.p99.toFixed(2) + 'ms',
      },
      {
        name: '请求/秒',
        value1: result1.requestsPerSecond.toFixed(2),
        value2: result2.requestsPerSecond.toFixed(2),
      },
      {
        name: '成功率',
        value1:
          ((result1.successfulRequests / result1.totalRequests) * 100).toFixed(
            2,
          ) + '%',
        value2:
          ((result2.successfulRequests / result2.totalRequests) * 100).toFixed(
            2,
          ) + '%',
      },
    ];

    for (const metric of metrics) {
      const diff = (
        ((parseFloat(metric.value2) - parseFloat(metric.value1)) /
          parseFloat(metric.value1)) *
        100
      ).toFixed(1);
      console.log(
        `│ ${metric.name.padEnd(22)} │ ${metric.value1.padEnd(15)} │ ${metric.value2.padEnd(15)} │ ${diff.padStart(5)}% │`,
      );
    }

    console.log(
      '└─────────────────────────────────────────────────────────────────────┘',
    );
  }

  generateReport(results: BenchmarkResult[]): string {
    let report = '\n# HTTP客户端性能基准测试报告\n\n';
    report += `测试时间: ${new Date().toLocaleString('zh-CN')}\n\n`;
    report += '## 测试环境\n\n';
    report += `- Node.js 版本: ${process.version}\n`;
    report += `- 平台: ${process.platform}\n`;
    report += `- 架构: ${process.arch}\n\n`;

    report += '## 测试结果汇总\n\n';
    report += '| 客户端 | 总请求数 | 成功率 | 平均响应时间 | P95 | 请求/秒 |\n';
    report +=
      '|--------|----------|--------|--------------|-----|----------|\n';

    for (const result of results) {
      const successRate = (
        (result.successfulRequests / result.totalRequests) *
        100
      ).toFixed(2);
      report += `| ${result.name} | ${result.totalRequests} | ${successRate}% | ${result.averageResponseTime.toFixed(2)}ms | ${result.p95.toFixed(2)}ms | ${result.requestsPerSecond.toFixed(2)} |\n`;
    }

    report += '\n## 详细指标\n\n';

    for (const result of results) {
      report += `### ${result.name}\n\n`;
      report += `- **总请求数**: ${result.totalRequests}\n`;
      report += `- **成功请求**: ${result.successfulRequests}\n`;
      report += `- **失败请求**: ${result.failedRequests}\n`;
      report += `- **平均响应时间**: ${result.averageResponseTime.toFixed(2)}ms\n`;
      report += `- **最小响应时间**: ${result.minResponseTime}ms\n`;
      report += `- **最大响应时间**: ${result.maxResponseTime}ms\n`;
      report += `- **P50 响应时间**: ${result.p50.toFixed(2)}ms\n`;
      report += `- **P90 响应时间**: ${result.p90.toFixed(2)}ms\n`;
      report += `- **P95 响应时间**: ${result.p95.toFixed(2)}ms\n`;
      report += `- **P99 响应时间**: ${result.p99.toFixed(2)}ms\n`;
      report += `- **吞吐量**: ${result.requestsPerSecond.toFixed(2)} 请求/秒\n`;
      report += `- **内存占用**: 堆内存 ${result.memoryUsage.heapUsed}MB / ${result.memoryUsage.heapTotal}MB\n\n`;
    }

    return report;
  }

  async runAllBenchmarks(): Promise<void> {
    console.log('🚀 开始HTTP客户端性能基准测试');
    console.log(`测试端点: ${this.testEndpoint}`);
    console.log(`开始时间: ${new Date().toLocaleString('zh-CN')}`);

    const allResults: BenchmarkResult[] = [];

    try {
      await this.runSingleRequestTest();

      await this.runConcurrencyTest();

      await this.runMemoryTest();

      await this.runConnectionPoolTest();

      console.log('\n' + '='.repeat(80));
      console.log('📊 测试完成');
      console.log('='.repeat(80));

      const report = this.generateReport(allResults);
      console.log(report);
    } catch (error) {
      console.error('\n❌ 测试过程中发生错误:', error);
      throw error;
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const baseUrl = args[0] || 'http://localhost:3000';

  const benchmark = new PerformanceBenchmark(baseUrl);
  await benchmark.runAllBenchmarks();
}

main().catch((error) => {
  console.error('Benchmark failed:', error);
  process.exit(1);
});
