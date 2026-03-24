import { Logger } from '@nestjs/common';
import type {
  NodeExecutor,
  NodeRegistryItem,
  NodeRegistry,
} from '@/modules/workflow/executors/node-executor.interface';

class NodeRegistryImpl implements NodeRegistry {
  private readonly logger = new Logger(NodeRegistryImpl.name);
  private executors: Map<string, NodeExecutor> = new Map();
  private descriptions: Map<string, string> = new Map();

  register(item: NodeRegistryItem): void {
    if (this.executors.has(item.type)) {
      this.logger.warn(
        `Node executor for type "${item.type}" is already registered, overwriting...`,
      );
    }
    this.executors.set(item.type, item.executor);
    if (item.description) {
      this.descriptions.set(item.type, item.description);
    }
  }

  getExecutor(type: string): NodeExecutor | undefined {
    return this.executors.get(type);
  }

  getAllTypes(): string[] {
    return Array.from(this.executors.keys());
  }

  getDescription(type: string): string | undefined {
    return this.descriptions.get(type);
  }
}

export const nodeRegistry = new NodeRegistryImpl();

export { NodeRegistryImpl };
