# 图标统一使用 lucide-vue-next 计划

## 背景
项目中存在内联 SVG 图标和 lucide-vue-next 图标混用的情况，需要统一使用 lucide-vue-next 图标库以保持代码一致性和可维护性。

## 需要修改的文件

### 1. WorkflowList.vue
| 位置 | 当前 SVG | 替换为 lucide 图标 |
|------|----------|-------------------|
| 第13-15行 | Plus 图标（创建工作流按钮） | `Plus` |
| 第60-62行 | Search 图标（搜索框内） | `Search` |
| 第100-105行 | FilePlus 图标（空状态） | `FilePlus` |
| 第137-139行 | Pencil 图标（编辑按钮） | `Pencil` |
| 第147-153行 | FileText 图标（日志按钮） | `FileText` |
| 第171-175行 | Trash 图标（删除按钮） | `Trash2` |
| 第207-209行 | ChevronLeft 图标（上一页） | `ChevronLeft` |
| 第219-221行 | ChevronRight 图标（下一页） | `ChevronRight` |

### 2. ExecutionList.vue
| 位置 | 当前 SVG | 替换为 lucide 图标 |
|------|----------|-------------------|
| 第210-213行 | CheckCircle 图标（空状态） | `CheckCircle2` |
| 第257-259行 | ChevronLeft 图标（上一页） | `ChevronLeft` |
| 第269-271行 | ChevronRight 图标（下一页） | `ChevronRight` |

### 3. ExecutionDetail.vue
| 位置 | 当前 SVG | 替换为 lucide 图标 |
|------|----------|-------------------|
| 第299-304行 | FileText 图标（空状态-虚拟滚动） | `FileText` |
| 第354-359行 | FileText 图标（空状态-普通） | `FileText` |

## 实施步骤

### Step 1: 修改 WorkflowList.vue
1. 更新 import 语句，添加所需图标：
   ```typescript
   import { Eye, Search, Plus, FilePlus, Pencil, FileText, Trash2, ChevronLeft, ChevronRight } from 'lucide-vue-next'
   ```
2. 替换所有内联 SVG 为 lucide 组件
3. 保持原有的 class 样式（h-4 w-4 等）

### Step 2: 修改 ExecutionList.vue
1. 更新 import 语句，添加所需图标：
   ```typescript
   import { ArrowLeft, RefreshCw, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-vue-next'
   ```
2. 替换所有内联 SVG 为 lucide 组件

### Step 3: 修改 ExecutionDetail.vue
1. 更新 import 语句，添加所需图标：
   ```typescript
   import { AlertCircle, ArrowLeft, RefreshCw, FileText } from 'lucide-vue-next'
   ```
2. 替换所有内联 SVG 为 lucide 组件

### Step 4: 验证
1. 运行 `pnpm run lint` 检查代码
2. 运行 `pnpm run test` 确保测试通过
3. 启动开发服务器验证视觉效果

## 注意事项
- 保持图标大小一致（h-4 w-4）
- 搜索框内的图标需要保持绝对定位样式
- 空状态图标较大（h-12 w-12），需要单独处理
- 确保所有图标颜色继承自父元素（使用 text-* 类）
