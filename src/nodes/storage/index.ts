import { RectNode } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'
import { nodeRegistry } from '../registry'
import { DataType } from '@/types/model/node'

nodeRegistry.registerNode({
  type: 'file-storage',
  view: RectNode,
  model: class FileStorageNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '文件操作'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        operation: 'read',
        filename: '/tmp/data.txt',
        encoding: 'utf8'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.STRING
    }

    getCustomNodeStyle(): Record<string, any> {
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
    getDefaultText(): string {
      return '数据库'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        dbType: 'sqlite',
        query: 'SELECT * FROM table',
        connection: 'default'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ARRAY
    }

    getCustomNodeStyle(): Record<string, any> {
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
    getDefaultText(): string {
      return '上下文存储'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        operation: 'set',
        key: 'data',
        scope: 'flow'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    getCustomNodeStyle(): Record<string, any> {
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
