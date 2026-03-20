# Checklist

- [x] GET 请求的 query 参数被正确记录到 request_params
- [x] POST/PUT/PATCH/DELETE 请求的 body 参数被正确记录到 request_params
- [x] request_params 不再进行 HTML 转义，直接保存原始 JSON 字符串
- [x] 代码通过 typecheck 检查
