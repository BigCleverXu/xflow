# Tasks

- [x] Task 1: 优化开始节点显示变量类型
  - [x] SubTask 1.1: 修改StartNodeView的getContentHtml方法，在显示变量名的同时显示类型标签
  - [x] SubTask 1.2: 使用DataType枚举获取类型显示文本和颜色

- [x] Task 2: 优化结束节点显示输出变量
  - [x] SubTask 2.1: 修改EndNodeView的getContentHtml方法，读取outputVariables属性
  - [x] SubTask 2.2: 显示输出变量名称和类型标签
  - [x] SubTask 2.3: 无输出变量时显示提示文本

- [x] Task 3: 优化HTTP请求节点显示解析后的URL
  - [x] SubTask 3.1: 修改HttpRequestNodeView的getContentHtml方法
  - [x] SubTask 3.2: 解析URL中的变量引用，转换为可读格式（如 `{节点名.属性}`）
  - [x] SubTask 3.3: 保持HTTP方法标签显示

- [x] Task 4: 验证修改
  - [x] SubTask 4.1: 验证开始节点正确显示变量名和类型
  - [x] SubTask 4.2: 验证结束节点正确显示输出变量和类型
  - [x] SubTask 4.3: 验证HTTP请求节点正确显示解析后的URL

# Task Dependencies
- [Task 4] depends on [Task 1, Task 2, Task 3]
