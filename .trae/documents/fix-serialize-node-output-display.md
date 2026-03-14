# 修复序列化节点输出显示

## 问题描述
序列化节点的视图没有像HTTP请求节点一样显示输出属性 `outputData [string]`。

## 原因分析
对比两个节点的视图实现：
- **HTTP请求节点** (`src/nodes/http/views.ts`): 在 `getContentHtml()` 方法中显示了输出属性列表
- **序列化节点** (`src/nodes/serialize/views.ts`): 只显示了输入配置信息，缺少输出属性显示

## 修复方案

### 修改文件
`src/nodes/serialize/views.ts`

### 具体修改
在 `SerializeNodeView` 的 `getContentHtml()` 方法中添加输出属性显示区域，参考 HTTP 请求节点的实现：

1. 从 `properties` 中获取 `outputProperties`
2. 使用 `DATA_TYPE_COLORS` 获取类型颜色
3. 渲染输出属性标签，显示 `outputData [string]`

### 实现代码
```typescript
import { BaseNodeView } from '@/nodes/base/BaseNodeView'
import { DataType } from '@/types/model/node'
import { DATA_TYPE_COLORS } from '@/config/colors'

export class SerializeNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const inputValue = properties.inputValue
    const outputProperties = properties.outputProperties || []

    let inputHtml = ''
    if (
      inputValue &&
      inputValue.valueType === 'node' &&
      inputValue.sourceNodeId
    ) {
      inputHtml = `<span style="color: #1890ff;">节点属性: ${inputValue.sourceFieldPath || '全部'}</span>`
    } else if (
      inputValue &&
      inputValue.valueType === 'fixed' &&
      inputValue.fixedValue !== undefined
    ) {
      const displayValue = String(inputValue.fixedValue).substring(0, 30)
      inputHtml = `<span style="color: #52c41a;">固定值: ${displayValue}${String(inputValue.fixedValue).length > 30 ? '...' : ''}</span>`
    } else {
      inputHtml = '<span style="color: #8c8c8c;">点击配置输入数据</span>'
    }

    const outputPropsHtml = outputProperties
      .map((prop: any) => {
        const type = prop.type || DataType.STRING
        const color = DATA_TYPE_COLORS[type] || DATA_TYPE_COLORS.any
        return `<span style="display: inline-flex; align-items: center; gap: 2px; background: #f5f5f5; padding: 2px 4px; border-radius: 3px; margin: 2px; font-size: 12px;">
        <span style="color: #595959;">${prop.name}</span>
        <span style="color: ${color};">[${type}]</span>
      </span>`
      })
      .join('')

    return `<div style="display: flex; flex-direction: column; gap: 6px; padding-bottom: 6px;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #8c8c8c; font-size: 12px; margin-right: 4px;">输入:</span>
        ${inputHtml}
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 4px; border-top: 1px solid #e8e8e8; padding-top: 6px; margin-top: 2px;">
        <span style="color: #8c8c8c; font-size: 12px; margin-right: 4px;">输出:</span>
        ${outputPropsHtml || '<span style="color: #8c8c8c; font-size: 12px;">无输出属性</span>'}
      </div>
    </div>`
  }
}
```

## 验证步骤
1. 运行 `pnpm run lint` 检查代码规范
2. 运行 `pnpm run typecheck` 检查类型定义
3. 运行 `pnpm run test` 确保测试通过
4. 运行 `pnpm run build` 确保构建成功
