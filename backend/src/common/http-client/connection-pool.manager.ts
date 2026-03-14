import * as http from 'http';
import * as https from 'https';

export interface ConnectionPoolStats {
  http: {
    maxSockets: number;
    maxFreeSockets: number;
    sockets: number;
    freeSockets: number;
  };
  https: {
    maxSockets: number;
    maxFreeSockets: number;
    sockets: number;
    freeSockets: number;
  };
}

export interface ConnectionPoolConfig {
  maxSockets: number;
  maxFreeSockets: number;
  keepAlive: boolean;
  keepAliveMsecs: number;
  timeout: number;
}

export class ConnectionPoolManager {
  private httpAgent: http.Agent;
  private httpsAgent: https.Agent;

  constructor(config: ConnectionPoolConfig) {
    this.httpAgent = new http.Agent({
      keepAlive: config.keepAlive,
      maxSockets: config.maxSockets,
      maxFreeSockets: config.maxFreeSockets,
      keepAliveMsecs: config.keepAliveMsecs,
      timeout: config.timeout,
    });

    this.httpsAgent = new https.Agent({
      keepAlive: config.keepAlive,
      maxSockets: config.maxSockets,
      maxFreeSockets: config.maxFreeSockets,
      keepAliveMsecs: config.keepAliveMsecs,
      timeout: config.timeout,
    });
  }

  getHttpAgent(): http.Agent {
    return this.httpAgent;
  }

  getHttpsAgent(): https.Agent {
    return this.httpsAgent;
  }

  getStats(): ConnectionPoolStats {
    return {
      http: {
        maxSockets: this.httpAgent.maxSockets,
        maxFreeSockets: this.httpAgent.maxFreeSockets,
        sockets: Object.keys(this.httpAgent.sockets).length,
        freeSockets: Object.keys(this.httpAgent.freeSockets).length,
      },
      https: {
        maxSockets: this.httpsAgent.maxSockets,
        maxFreeSockets: this.httpsAgent.maxFreeSockets,
        sockets: Object.keys(this.httpsAgent.sockets).length,
        freeSockets: Object.keys(this.httpsAgent.freeSockets).length,
      },
    };
  }

  destroy(): void {
    this.httpAgent.destroy();
    this.httpsAgent.destroy();
  }
}
