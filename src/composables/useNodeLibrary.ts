import { ref, shallowRef, computed, watchEffect } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import { nodeRegistry } from '@/nodes'
import {
  getNodeIcon,
  getNodeLabel,
  HIDDEN_NODE_TYPES,
  DEFAULT_NODE_PROPERTIES,
} from '@/config/nodeConstants'
import { COLORS } from '@/config/colors'
import { generateNodeId } from '@/utils/idUtils'

interface NodeCategory {
  id: string
  name: string
  color: string
  nodes: any[]
}

export function useNodeLibrary() {
  const allCategories = shallowRef<NodeCategory[]>(nodeRegistry.getCategories())
  const searchKeyword = ref('')
  const debouncedSearchKeyword = ref('')

  const debouncedSearch = useDebounceFn((keyword: string) => {
    debouncedSearchKeyword.value = keyword
  }, 200)

  watchEffect(() => {
    debouncedSearch(searchKeyword.value)
  })

  const filteredCategories = computed(() => {
    const keyword = debouncedSearchKeyword.value.toLowerCase().trim()

    const filterNodes = (nodes: any[]) => {
      return nodes.filter((node) => !HIDDEN_NODE_TYPES.includes(node.type))
    }

    if (!keyword) {
      return allCategories.value
        .map((category) => ({
          ...category,
          nodes: filterNodes(category.nodes),
        }))
        .filter((category) => category.nodes.length > 0)
    }

    return allCategories.value
      .map((category) => {
        const filteredNodes = category.nodes.filter(
          (node) =>
            !HIDDEN_NODE_TYPES.includes(node.type) &&
            (node.type.toLowerCase().includes(keyword) ||
              (node.description &&
                node.description.toLowerCase().includes(keyword))),
        )
        return {
          ...category,
          nodes: filteredNodes,
        }
      })
      .filter((category) => category.nodes.length > 0)
  })

  const nodeTypes = computed(() => {
    return allCategories.value.flatMap((category) => category.nodes)
  })

  const getNodeLabelByType = (nodeType: string): string => {
    const node = nodeTypes.value.find((n) => n.type === nodeType)
    return getNodeLabel(nodeType, node?.description)
  }

  const getNodeColor = (categoryId: string): string => {
    const category = allCategories.value.find((c) => c.id === categoryId)
    return category ? category.color : COLORS.gray
  }

  const getNodeIconByType = (nodeType: string) => {
    return getNodeIcon(nodeType)
  }

  const createNodeConfig = (nodeType: string, x: number, y: number) => {
    return {
      id: generateNodeId(nodeType),
      type: nodeType,
      x,
      y,
      text: getNodeLabelByType(nodeType),
      properties: { ...DEFAULT_NODE_PROPERTIES },
    }
  }

  return {
    filteredCategories,
    searchKeyword,
    getNodeLabel: getNodeLabelByType,
    getNodeColor,
    getNodeIcon: getNodeIconByType,
    createNodeConfig,
  }
}
