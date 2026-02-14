import { RectNode } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'
import { nodeRegistry } from '../registry'
import { DataType } from '@/types/model/node'

nodeRegistry.registerNode({
  type: 'file-storage',
  view: RectNode,
  model: class FileStorageNodeModel extends BaseNodeModel {
    protected getDefaultText(): string {
      return '文件操作'
    }

    protected getDefaultProperties(): Record<string, any> {
      return {
        operation: 'read',
        filename: '/tmp/data.txt',
        encoding: 'utf8'
      }
    }

    protected getDefaultOutputDataType(): DataType {
      return DataType.STRING
    }

    protected getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#fff1f0',
        stroke: '#ff4d4f'
      }
    }
  },
  category: 'storage',
  description: '文件读写节点',
  outputDataType: DataType.STRING
})

nodeRegistry.registerNode({
  type: 'database-storage',
  view: RectNode,
  model: class DatabaseStorageNodeModel extends BaseNodeModel {
    protected getDefaultText(): string {
      return '数据库'
    }

    protected getDefaultProperties(): Record<string, any> {
      return {
        dbType: 'sqlite',
        query: 'SELECT * FROM table',
        connection: 'default'
      }
    }

    protected getDefaultOutputDataType(): DataType {
      return DataType.ARRAY
    }

    protected getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#fff1f0',
        stroke: '#ff4d4f'
      }
    }
  },
  category: 'storage',
  description: '数据库节点',
  outputDataType: DataType.ARRAY
})

nodeRegistry.registerNode({
  type: 'context-storage',
  view: RectNode,
  model: class ContextStorageNodeModel extends BaseNodeModel {
    protected getDefaultText(): string {
      return '上下文存储'
    }

    protected getDefaultProperties(): Record<string, any> {
      return {
        operation: 'set',
        key: 'data',
        scope: 'flow'
      }
    }

    protected getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    protected getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#fff1f0',
        stroke: '#ff4d4f'
      }
    }
  },
  category: 'storage',
  description: '上下文存储节点',
  outputDataType: DataType.ANY
})
