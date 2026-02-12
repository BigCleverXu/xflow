# 样式开发规范与指南

## 1. 概述

本指南旨在建立统一的样式开发标准，确保团队成员在使用 Tailwind CSS 进行样式开发时遵循一致的规范，提高代码可维护性和一致性。

## 2. 目录结构

```
src/styles/
├── main.css            # 全局样式文件，包含 Tailwind 导入和全局重置
├── components/         # 组件级样式文件（如需）
└── STYLE_GUIDE.md      # 样式开发指南
```

## 3. Tailwind CSS 使用规范

### 3.1 工具类使用原则

- **优先使用工具类**：优先使用 Tailwind 提供的工具类，避免编写自定义 CSS
- **合理组合**：通过组合工具类实现复杂样式，保持 HTML 结构清晰
- **响应式设计**：使用 Tailwind 的响应式前缀（sm:, md:, lg:, xl:）实现响应式布局
- **语义化命名**：虽然使用工具类，但仍应保持 HTML 结构的语义化

### 3.2 自定义配置

- 自定义颜色、字体、阴影等应在 `tailwind.config.js` 中配置
- 遵循项目现有的设计系统和颜色方案
- 新添加的自定义配置应与现有配置保持一致的命名规范

### 3.3 工具类排序

为提高可读性，建议按照以下顺序排列工具类：

1. **布局类**：display, position, float, clear, visibility, overflow
2. **盒模型类**：width, height, margin, padding, border
3. **背景类**：background, opacity
4. **文本类**：font, text, line-height, letter-spacing, text-align
5. **转换类**：transform, transition
6. **其他类**：cursor, user-select

示例：
```html
<div class="flex items-center justify-between p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
  <!-- 内容 -->
</div>
```

## 4. 命名规范

### 4.1 自定义类命名

如需创建自定义类，应遵循以下命名规范：

- **BEM 命名法**：使用 Block__Element--Modifier 命名约定
- **小写字母**：所有类名使用小写字母
- **连字符分隔**：单词之间使用连字符（-）分隔
- **语义化**：类名应反映其用途，而非样式

示例：
```css
/* 好的命名 */
.button {
  /* 样式 */
}

.button--primary {
  /* 样式 */
}

.button__icon {
  /* 样式 */
}

/* 避免的命名 */
.red-text {
  /* 样式 */
}

.big-font {
  /* 样式 */
}
```

### 4.2 变量命名

在 `tailwind.config.js` 中定义的变量应遵循以下规范：

- **驼峰命名**：使用驼峰命名法
- **语义化**：变量名应反映其用途
- **一致性**：保持变量命名风格的一致性

示例：
```javascript
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        primary: '#1890ff',
        success: '#52c41a',
        warning: '#fa8c16',
        error: '#f5222d',
        info: '#1890ff',
      },
    },
  },
}
```

## 5. 最佳实践

### 5.1 性能优化

- **避免过度使用工具类**：虽然工具类方便，但过度使用会导致 HTML 臃肿
- **合理使用 @apply**：对于重复出现的样式组合，可使用 @apply 提取为自定义类
- **按需加载**：确保 Tailwind 只生成项目中使用的样式

### 5.2 可维护性

- **注释**：对于复杂的样式组合，添加注释说明其用途
- **组件化**：将重复的 UI 模式抽象为组件
- **文档**：为重要的样式模式和组件添加文档

### 5.3 响应式设计

- **移动优先**：采用移动优先的设计理念
- **断点使用**：合理使用 Tailwind 的响应式断点
- **测试**：在不同设备上测试响应式布局

## 6. 代码审查要点

在代码审查时，应关注以下几点：

- 样式是否遵循本指南的规范
- 是否合理使用了 Tailwind 工具类
- 是否存在不必要的自定义 CSS
- 响应式设计是否合理
- 代码是否清晰易读

## 7. 工具推荐

- **Tailwind CSS IntelliSense**：VS Code 插件，提供 Tailwind 工具类的智能提示
- **Prettier**：代码格式化工具，保持代码风格一致
- **ESLint**：代码检查工具，避免常见错误

## 8. 常见问题与解决方案

### 8.1 工具类冲突

**问题**：多个工具类应用于同一元素时产生冲突

**解决方案**：
- 了解工具类的优先级
- 合理调整工具类的顺序
- 必要时使用自定义类

### 8.2 HTML 臃肿

**问题**：使用过多工具类导致 HTML 代码臃肿

**解决方案**：
- 提取重复的样式组合为自定义类
- 使用组件化思想
- 合理使用 @apply

### 8.3 响应式布局问题

**问题**：在不同设备上布局显示异常

**解决方案**：
- 采用移动优先的设计理念
- 合理使用响应式断点
- 在不同设备上测试

## 9. 总结

遵循本指南的规范进行样式开发，可以提高代码的可维护性、一致性和可读性，同时充分发挥 Tailwind CSS 的优势。团队成员应共同遵守这些规范，确保项目的样式代码质量。
