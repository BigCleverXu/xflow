# Tasks - UrlFieldSelector DOMPurify 优化

- [x] Task 1: 安装 DOMPurify 依赖
  - [x] SubTask 1.1: 检查是否已安装 DOMPurify
  - [x] SubTask 1.2: 如未安装则添加到 package.json

- [x] Task 2: 安装 DOMPurify 类型定义
  - [x] SubTask 2.1: 检查是否已安装 @types/dompurify
  - [x] SubTask 2.2: 如未安装则添加类型定义依赖

- [x] Task 3: 修改 initEditorContent 使用 DOMPurify
  - [x] SubTask 3.1: 移除 console.log 调试代码
  - [x] SubTask 3.2: 使用 DOMPurify.sanitize() 替代直接 innerHTML 赋值

- [x] Task 4: 修改 handleSelect 使用 DOMPurify
  - [x] SubTask 4.1: 使用 DOMPurify.sanitize() 消毒 span.outerHTML

- [x] Task 5: 验证优化效果
  - [x] SubTask 5.1: 运行 lint 检查
  - [x] SubTask 5.2: 运行 typecheck 检查
