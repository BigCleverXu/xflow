const NODE_ID_REGEX = /^(.+?)的(.+?)属性$/
const NODE_ID_IN_PARENTHESES = /\([^)]+\)$/

export function filterNodeIdFromInputData(inputData: any): any {
  if (inputData === null || inputData === undefined) {
    return inputData
  }

  if (Array.isArray(inputData)) {
    return inputData.map(item => filterNodeIdFromInputData(item))
  }

  if (typeof inputData === 'object') {
    const result: Record<string, any> = {}

    for (const [key, value] of Object.entries(inputData)) {
      const match = key.match(NODE_ID_REGEX)

      if (match) {
        let [, nodeLabel, fieldPath] = match
        nodeLabel = nodeLabel.replace(NODE_ID_IN_PARENTHESES, '').trim()
        const newKey = `[${nodeLabel}] ${fieldPath}`
        result[newKey] = filterNodeIdFromInputData(value)
      } else if (key === '固定值') {
        result[key] = value
      } else if (typeof value === 'object' && value !== null) {
        const filteredValue = filterNodeIdFromInputData(value)
        if (Object.keys(filteredValue).length > 0) {
          result[key] = filteredValue
        }
      } else {
        result[key] = value
      }
    }

    return result
  }

  return inputData
}

export function sanitizeInputDataForLog(inputData: any): any {
  if (inputData === null || inputData === undefined) {
    return inputData
  }

  if (Array.isArray(inputData)) {
    return inputData.map(item => sanitizeInputDataForLog(item))
  }

  if (typeof inputData === 'object') {
    const result: Record<string, any> = {}

    for (const [key, value] of Object.entries(inputData)) {
      if (key === '固定值') {
        result[key] = value
      } else if (typeof value === 'object' && value !== null) {
        const innerKey = Object.keys(value)[0]
        const innerValue = Object.values(value)[0]

        const match = innerKey?.match(NODE_ID_REGEX)
        if (match) {
          let [, nodeLabel, fieldPath] = match
          nodeLabel = nodeLabel.replace(NODE_ID_IN_PARENTHESES, '').trim()
          const newKey = `[${nodeLabel}] ${fieldPath}`
          const sanitizedValue = sanitizeInputDataForLog(innerValue)
          result[`${key}:${newKey}`] = sanitizedValue
        } else {
          const filteredValue = sanitizeInputDataForLog(value)
          if (Object.keys(filteredValue).length > 0) {
            result[key] = filteredValue
          }
        }
      } else {
        result[key] = value
      }
    }

    return result
  }

  return inputData
}
