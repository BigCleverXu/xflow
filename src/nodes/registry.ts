import LogicFlow from '@logicflow/core'
import { NodeConfig, NodeCategoryInfo, RegistrationOptions } from './types'
import { RectNode } from '@logicflow/core'
import { BaseNodeModel } from './base/BaseNodeModel'

export class NodeRegistry {
  private categories: Map<string, NodeCategoryInfo> = new Map()

  constructor() {
    this.initializeCategories()
  }

  private initializeCategories() {
    this.categories.set('custom', {
      id: 'custom',
      name: '基础节点',
      color: '#8c8c8c',
      nodes: [],
      order: 0
    })

    this.categories.set('input', {
      id: 'input',
      name: '输入节点',
      color: '#52c41a',
      nodes: [],
      order: 1
    })

    this.categories.set('process', {
      id: 'process',
      name: '处理节点',
      color: '#1890ff',
      nodes: [],
      order: 2
    })

    this.categories.set('logic', {
      id: 'logic',
      name: '逻辑节点',
      color: '#fa8c16',
      nodes: [],
      order: 3
    })

    this.categories.set('storage', {
      id: 'storage',
      name: '存储节点',
      color: '#ff4d4f',
      nodes: [],
      order: 4
    })

    this.categories.set('output', {
      id: 'output',
      name: '输出节点',
      color: '#722ed1',
      nodes: [],
      order: 5
    })
  }

  registerNode(config: NodeConfig) {
    const category = this.categories.get(config.category)
    if (category) {
      category.nodes.push(config)
    } else {
      console.warn(`Category ${config.category} not found for node ${config.type}`)
    }
  }

  registerToLogicFlow(options: RegistrationOptions) {
    const { lf, categories } = options

    this.categories.forEach((category, categoryId) => {
      if (categories && !categories.includes(categoryId)) {
        return
      }

      category.nodes.forEach(nodeConfig => {
        lf.register({
          type: nodeConfig.type,
          view: nodeConfig.view,
          model: nodeConfig.model
        })
      })
    })
  }

  getCategories() {
    return Array.from(this.categories.values())
      .sort((a, b) => (a.order || 0) - (b.order || 0))
  }

  getNodesByCategory(categoryId: string) {
    const category = this.categories.get(categoryId)
    return category ? category.nodes : []
  }

  getAllNodes() {
    const allNodes: NodeConfig[] = []
    this.categories.forEach(category => {
      allNodes.push(...category.nodes)
    })
    return allNodes
  }
}

export const nodeRegistry = new NodeRegistry()
