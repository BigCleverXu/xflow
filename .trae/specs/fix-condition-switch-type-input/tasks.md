# Tasks

- [x] Task 1: 修改 ValueSourceSelector 组件以支持类型感知输入控件
  - [x] SubTask 1.1: 添加源属性数据类型的获取逻辑（从 cascaderOptions 中获取选中源属性的 dataType）
  - [x] SubTask 1.2: 添加布尔类型下拉选择器（Select 组件）
  - [x] SubTask 1.3: 添加数值类型数字输入框（Input type="number"）
  - [x] SubTask 1.4: 添加计算属性判断应显示哪种输入控件
  - [x] SubTask 1.5: 修改固定值更新逻辑，确保布尔值和数值正确存储

- [x] Task 2: 修改条件判断节点执行器的类型转换逻辑
  - [x] SubTask 2.1: 在 evaluateConditionRule 函数中添加源属性类型检测
  - [x] SubTask 2.2: 添加 convertToType 辅助函数用于类型转换
  - [x] SubTask 2.3: 根据源属性类型正确转换固定值

- [x] Task 3: 修改开关节点执行器的类型转换逻辑
  - [x] SubTask 3.1: 在 evaluateSwitchRule 函数中添加源属性类型检测
  - [x] SubTask 3.2: 根据源属性类型正确转换固定值

- [x] Task 4: 修改比较函数以支持类型安全比较
  - [x] SubTask 4.1: 修改 compareValues 函数，添加类型严格比较选项
  - [x] SubTask 4.2: 修改 compareWithOperator 函数，添加类型严格比较选项

- [x] Task 5: 测试验证
  - [x] SubTask 5.1: 测试布尔类型输入和比较
  - [x] SubTask 5.2: 测试数值类型输入和比较
  - [x] SubTask 5.3: 测试字符串类型输入和比较
  - [x] SubTask 5.4: 运行 lint 和类型检查

# Task Dependencies
- Task 2、Task 3、Task 4 依赖 Task 1（需要先确定数据类型传递方式）
- Task 5 依赖 Task 1-4 完成
