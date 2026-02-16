import LogicFlow from '@logicflow/core'
import { NodeConfig, NodeCategory, RegistrationOptions } from './types'
import { RectNode, DiamondNode } from '@logicflow/core'
import { BaseNodeModel, BaseDiamondNodeModel } from './base/BaseNodeModel'

// Centralized node registry
export class NodeRegistry {
  private categories: Map<string, NodeCategory> = new Map()

  constructor() {
    this.initializeCategories()
  }

  private initializeCategories() {
    // Define categories with their metadata and order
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

  // Register a node configuration
  registerNode(config: NodeConfig) {
    const category = this.categories.get(config.category)
    if (category) {
      category.nodes.push(config)
    } else {
      console.warn(`Category ${config.category} not found for node ${config.type}`)
    }
  }

  // Register all nodes to LogicFlow
  registerToLogicFlow(options: RegistrationOptions) {
    const { lf, categories } = options

    this.categories.forEach((category, categoryId) => {
      // Skip if specific categories are requested and this isn't one of them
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

  // Get all categories sorted by order
  getCategories() {
    return Array.from(this.categories.values())
      .sort((a, b) => (a.order || 0) - (b.order || 0))
  }

  // Get nodes by category
  getNodesByCategory(categoryId: string) {
    const category = this.categories.get(categoryId)
    return category ? category.nodes : []
  }

  // Get all nodes
  getAllNodes() {
    const allNodes: NodeConfig[] = []
    this.categories.forEach(category => {
      allNodes.push(...category.nodes)
    })
    return allNodes
  }
}

// Create a singleton instance
export const nodeRegistry = new NodeRegistry()
