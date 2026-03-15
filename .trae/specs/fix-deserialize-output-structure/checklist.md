# Checklist

## 功能验证
- [x] 反序列化节点输出数据包含 `outputData` 包装层
- [x] JSON 对象反序列化输出格式正确
- [x] JSON 数组反序列化输出格式正确
- [x] 基本类型（string、number、boolean）反序列化输出格式正确
- [x] 下游节点能够通过 `outputData.xx` 正确访问反序列化后的数据属性

## 代码质量
- [x] 后端单元测试全部通过
- [x] 代码修改符合项目规范
