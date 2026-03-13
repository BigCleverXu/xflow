import {
  NodeConfig,
  NodeCategoryInfo,
  RegistrationOptions,
} from '@/types/node/config'
import { NODE_CATEGORIES } from '@/config/nodeCategories'

export class NodeRegistry {
  private categories: Map<string, NodeCategoryInfo> = new Map()
  private registeredNodeTypes: Set<string> = new Set()

  constructor() {
    this.initializeCategories()
  }

  private initializeCategories() {
    NODE_CATEGORIES.forEach((category) => {
      this.categories.set(category.id, {
        id: category.id,
        name: category.name,
        color: category.color,
        nodes: [],
        order: category.order,
      })
    })
  }

  registerCategory(category: {
    id: string
    name: string
    color: string
    order: number
  }) {
    if (!this.categories.has(category.id)) {
      this.categories.set(category.id, {
        id: category.id,
        name: category.name,
        color: category.color,
        nodes: [],
        order: category.order,
      })
    }
  }

  registerNode(config: NodeConfig) {
    if (this.registeredNodeTypes.has(config.type)) {
      console.warn(
        `Node type ${config.type} is already registered. Skipping duplicate registration.`,
      )
      return
    }

    const category = this.categories.get(config.category)
    if (category) {
      category.nodes.push(config)
      this.registeredNodeTypes.add(config.type)
    } else {
      console.warn(
        `Category ${config.category} not found for node ${config.type}`,
      )
    }
  }

  isNodeRegistered(type: string): boolean {
    return this.registeredNodeTypes.has(type)
  }

  registerToLogicFlow(options: RegistrationOptions) {
    const { lf, categories } = options

    this.categories.forEach((category, categoryId) => {
      if (categories && !categories.includes(categoryId)) {
        return
      }

      category.nodes.forEach((nodeConfig) => {
        lf.register({
          type: nodeConfig.type,
          view: nodeConfig.view,
          model: nodeConfig.model,
        })
      })
    })
  }

  getCategories() {
    return Array.from(this.categories.values()).sort(
      (a, b) => (a.order || 0) - (b.order || 0),
    )
  }

  getNodesByCategory(categoryId: string) {
    const category = this.categories.get(categoryId)
    return category ? category.nodes : []
  }

  getAllNodes() {
    const allNodes: NodeConfig[] = []
    this.categories.forEach((category) => {
      allNodes.push(...category.nodes)
    })
    return allNodes
  }
}

export const nodeRegistry = new NodeRegistry()
