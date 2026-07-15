# HTTP 通用约定

## 响应信封

成功：

```json
{
  "code": 0,
  "message": "ok",
  "data": { }
}
```

失败：

```json
{
  "code": "VALIDATION_ERROR",
  "message": "人类可读说明",
  "data": null
}
```

## HTTP 状态码

| HTTP | code | 说明 |
|------|------|------|
| 200 | 0 | 成功 |
| 400 | VALIDATION_ERROR | 参数校验失败 |
| 413 | PAYLOAD_TOO_LARGE | 上传超过 5MB |
| 422 | UNPROCESSABLE | 图片无法识别对话等 |
| 500 | INTERNAL_ERROR | 服务端/LLM 异常 |
| 503 | LLM_UNAVAILABLE | LLM 未配置或不可用 |

## 鉴权

- MVP：**无鉴权**，公开 API
- CORS：允许 web 源（localhost:3000）

## 请求 ID

- 响应头 `x-request-id`（可选 body 不含）
