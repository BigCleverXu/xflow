# HTTP请求节点日志 inputData 格式优化计划

## 问题
当前实现的日志格式不够清晰，显示为：
```json
[
  { "请求头-Authorization": "nodeA的data.token属性" },
  { "请求体-username": "nodeA的data.name属性" }
]
```

## 期望格式
修改为更清晰的嵌套格式：
```json
[
  { 
    "请求头-asd": { 
      "开始(start-node-1772176743590)的a属性": 1 
    } 
  },
  { 
    "请求体-aaa": { 
      "开始(start-node-1772176743590)的a属性": 1 
    } 
  }
]
```

## 修改方案

### 1. 修改 getHeadersInputData 函数
- 内层 key 格式改为 `"节点名称(节点ID)的属性路径属性"`
- 内层 value 为实际的节点属性值
- 外层 key 保持 `"请求头-XXX"` 格式

### 2. 修改 getBodyParamsInputData 函数
- 同样改为嵌套格式
- 外层 key 为 `"请求体-XXX"`
- 内层 key 为节点属性路径
- 内层 value 为实际值

### 3. 修改 getUrlInputData 函数
- 同样改为嵌套格式
- 内层 key 格式为 `"节点名称(节点ID)的属性路径属性"`
- 内层 value 为实际的节点属性值

## 修改文件
- `src/nodes/executors/index.ts`

## 实现步骤
1. 修改 getHeadersInputData 函数的内层格式
2. 修改 getBodyParamsInputData 函数的内层格式  
3. 修改 getUrlInputData 函数的内层格式（保持一致性）
4. 运行 lint 验证代码正确性
