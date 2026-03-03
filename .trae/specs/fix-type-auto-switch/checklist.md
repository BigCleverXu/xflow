# Checklist

- [x] `shouldConvertType` 函数支持 OBJECT 类型作为源类型进行转换
- [x] `shouldConvertType` 函数支持 ARRAY 类型作为源类型进行转换
- [x] `shouldConvertType` 函数支持从 OBJECT/ARRAY 转换到基本类型
- [x] `shouldConvertType` 函数支持 OBJECT 与 ARRAY 之间的相互转换
- [x] `shouldConvertType` 函数在源类型为 ANY、NULL、UNDEFINED 时仍返回 false
- [x] `shouldConvertType` 函数在类型相同时返回 false
- [x] `typeConversion.test.ts` 中所有测试用例通过
- [x] `OutputVariableItem.test.ts` 中所有测试用例通过
- [x] 选择 OBJECT 类型数据源时，变量类型自动切换为 OBJECT
- [x] 选择 ARRAY 类型数据源时，变量类型自动切换为 ARRAY
- [x] 代码通过 lint 检查（项目中已存在的 lint 错误与本次修改无关）
