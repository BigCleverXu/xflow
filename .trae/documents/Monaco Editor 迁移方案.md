# Monaco Editor 迁移方案

## 一、集成方案

### 1.1 依赖安装
```bash
pnpm add monaco-editor @monaco-editor/loader
```

### 1.2 Vite 配置调整
配置 Monaco Editor 的 Worker 文件处理，确保语法高亮和代码提示正常工作。

### 1.3 组件结构
创建 `src/components/ui/monaco-editor/` 目录，包含：
- `MonacoEditor.vue` - 核心编辑器组件
- `index.ts` - 导出入口
- `themes.ts` - 主题配置
- `languages.ts` - 语言配置

---

## 二、编辑器功能规划

### 2.1 核心特性
| 功能 | 说明 |
|------|------|
| 语法高亮 | JavaScript、JSON、SQL、Mustache 模板 |
| 代码提示 | JavaScript 智能提示、JSON Schema 校验 |
| 错误标记 | 实时语法错误检测和红波浪线标记 |
| 代码格式化 | 一键格式化 JSON/JavaScript |
| 行号显示 | 可配置显示/隐藏 |
| 迷你地图 | 大型文件导航 |

### 2.2 语言支持映射
| 节点类型 | 字段 | 语言模式 |
|----------|------|----------|
| function-process | function | javascript |
| http-request | headers, body | json |
| template-process | template | mustache |
| database-storage | query | sql |
| start-node | data | json |

---

## 三、数据交互机制

### 3.1 双向绑定
```typescript
// Props
interface MonacoEditorProps {
  modelValue: string
  language: 'javascript' | 'json' | 'sql' | 'mustache' | 'plaintext'
  readOnly?: boolean
  minHeight?: string
  maxHeight?: string
}

// Emits
emit('update:modelValue', value)
emit('change', value)
emit('validate', errors)
```

### 3.2 数据流
```
NodeConfig.vue
    ↓ props.modelValue
MonacoEditor.vue
    ↓ editor.setValue()
Monaco Instance
    ↓ onDidChangeModelContent
emit('update:modelValue')
    ↑
NodeConfig.vue
```

---

## 四、界面布局设计

### 4.1 尺寸规格
- 最小高度：150px（比原 textarea 的 100px 略大）
- 最大高度：400px（防止占用过多空间）
- 响应式：随 Sheet 面板宽度自适应

### 4.2 位置集成
替换 NodeConfig.vue 中的 `<Textarea>` 组件：
```vue
<MonacoEditor 
  v-else-if="field.type === 'textarea'" 
  :id="field.key"
  v-model="nodeProperties[field.key]"
  :language="getEditorLanguage(field.key, nodeProperties)"
  class="min-h-[150px]"
/>
```

---

## 五、性能优化策略

### 5.1 懒加载
使用 `@monaco-editor/loader` 实现编辑器异步加载

### 5.2 实例管理
- 使用 `shallowRef` 存储编辑器实例
- 组件卸载时调用 `editor.dispose()`
- 使用 `v-show` 替代 `v-if` 保持实例

### 5.3 内存控制
- 限制同时打开的编辑器实例数量
- 非激活状态时释放语法分析器

---

## 六、扩展性设计

### 6.1 主题接口
```typescript
interface EditorTheme {
  name: string
  base: 'vs' | 'vs-dark' | 'hc-black'
  rules: TokenColorRule[]
  colors: ColorMap
}
```

### 6.2 快捷键注册
预留 `registerCommand` 接口支持自定义快捷键

### 6.3 插件扩展点
- 自定义语言支持
- 自定义代码片段
- 自定义校验器

---

## 七、实施步骤

1. **安装依赖** - 添加 monaco-editor 和 loader
2. **创建组件** - 实现 MonacoEditor.vue 核心组件
3. **配置 Vite** - 处理 Worker 文件
4. **集成主题** - 适配项目配色方案
5. **更新 NodeConfig** - 替换 textarea 为 Monaco Editor
6. **测试验证** - 确保各节点类型正常工作

---

## 八、兼容性保障

- 保留原 Textarea 组件作为降级方案
- 通过 `field.editorType` 字段区分编辑器类型
- 非 textarea 类型字段保持原有实现不变