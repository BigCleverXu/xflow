# 添加节点配置抽屉宽度计划

## 背景
当前节点配置抽屉（NodeConfig.vue）使用 SheetContent 组件，宽度设置为 `w-full sm:max-w-lg md:max-w-xl`。用户希望将抽屉宽度调整为较大宽度，与 LogDrawer 保持一致。

## 当前状态分析

### 现有宽度设置
| 组件 | 当前宽度设置 |
|------|-------------|
| NodeConfig.vue | `w-full sm:max-w-lg md:max-w-xl` |
| InputVariablesDialog.vue | `w-full sm:max-w-lg md:max-w-xl` |
| LogDrawer.vue | `w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl` |

## 实施方案

### 目标宽度
将 NodeConfig.vue 的抽屉宽度调整为：
```
w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl
```

### 响应式断点说明
| 断点 | 最大宽度 | 实际宽度 |
|------|---------|---------|
| 默认（移动端） | w-full | 100% |
| sm (≥640px) | max-w-xl | 36rem (576px) |
| md (≥768px) | max-w-2xl | 42rem (672px) |
| lg (≥1024px) | max-w-3xl | 48rem (768px) |

## 实施步骤

### Step 1: 修改 NodeConfig.vue
修改第157行的 SheetContent 组件的 class 属性：

**修改前：**
```vue
<SheetContent side="right" class="w-full sm:max-w-lg md:max-w-xl p-0 flex flex-col overflow-hidden" @interact-outside="handleInteractOutside">
```

**修改后：**
```vue
<SheetContent side="right" class="w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl p-0 flex flex-col overflow-hidden" @interact-outside="handleInteractOutside">
```

### Step 2: 验证
1. 运行 `pnpm run lint` 检查无类型错误
2. 启动开发服务器验证视觉效果

## 影响范围
- 仅影响 NodeConfig.vue 组件
- 不影响其他使用 SheetContent 的组件（LogDrawer、InputVariablesDialog）
- 响应式布局保持正常工作
