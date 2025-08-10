# HTTP 请求封装

这个项目使用 axios 封装了一个功能完整的 HTTP 请求方法，提供了统一的接口和错误处理。

## 主要特性

- ✅ 统一的请求/响应拦截器
- ✅ 自动 token 认证
- ✅ 完善的错误处理
- ✅ TypeScript 类型支持
- ✅ 便捷的 HTTP 方法
- ✅ 可配置的请求选项

## 基本用法

### 1. 主要的 request 方法

```typescript
import { request } from '@/utils/request';

// GET 请求
const users = await request<User[]>('/users', { method: 'GET' });

// POST 请求
const newUser = await request<User>('/users', { method: 'POST' }, {
  name: 'John Doe',
  email: 'john@example.com'
});

// PUT 请求
const updatedUser = await request<User>('/users/1', { method: 'PUT' }, {
  name: 'John Updated'
});

// DELETE 请求
await request('/users/1', { method: 'DELETE' });
```

### 2. 便捷方法

```typescript
import { get, post, put, del, patch } from '@/utils/request';

// GET 请求
const users = await get<User[]>('/users');
const user = await get<User>('/users/1', { include: 'profile' });

// POST 请求
const newUser = await post<User>('/users', {
  name: 'Jane Doe',
  email: 'jane@example.com'
});

// PUT 请求
const updatedUser = await put<User>('/users/1', {
  name: 'Jane Updated'
});

// DELETE 请求
await del('/users/1');

// PATCH 请求
const patchedUser = await patch<User>('/users/1', {
  name: 'Jane Patched'
});
```

### 3. 带选项的请求

```typescript
// 自定义超时时间
const users = await get<User[]>('/users', undefined, { 
  timeout: 5000 
});

// 自定义请求头
const user = await get<User>('/users/1', undefined, {
  headers: {
    'X-Custom-Header': 'custom-value'
  }
});

// 带认证的请求
const profile = await get<User>('/profile', undefined, {
  headers: {
    'Authorization': 'Bearer your-token-here'
  }
});
```

## 配置选项

### 环境变量

在 `.env` 文件中配置 API 基础 URL：

```bash
VITE_API_BASE_URL=https://api.example.com
```

### 默认配置

- **baseURL**: `/api` (可通过环境变量覆盖)
- **timeout**: 10000ms
- **Content-Type**: `application/json`

## 拦截器功能

### 请求拦截器

- 自动添加 Authorization header (如果存在 token)
- 请求日志记录
- 可扩展的自定义逻辑

### 响应拦截器

- 统一的响应数据处理
- 业务错误处理
- HTTP 状态码错误处理
- 网络错误处理

## 错误处理

### HTTP 状态码错误

```typescript
try {
  const user = await get<User>('/users/999');
} catch (error: any) {
  switch (error.status) {
    case 401:
      console.error('未授权，请重新登录');
      break;
    case 403:
      console.error('禁止访问');
      break;
    case 404:
      console.error('资源不存在');
      break;
    case 500:
      console.error('服务器错误');
      break;
    default:
      console.error('请求失败:', error.message);
  }
}
```

### 业务错误

如果后端返回的数据结构是：

```json
{
  "code": 400,
  "message": "参数错误",
  "data": null
}
```

拦截器会自动处理并抛出错误：

```typescript
try {
  const result = await post('/api/endpoint', data);
} catch (error: any) {
  if (error.code === 400) {
    console.error('参数错误:', error.message);
  }
}
```

## 类型定义

### RequestOptions 接口

```typescript
interface RequestOptions {
  method?: Method;           // HTTP 方法
  headers?: Record<string, string>;  // 请求头
  params?: Record<string, any>;      // URL 参数
  timeout?: number;          // 超时时间
  [key: string]: any;        // 其他 axios 配置
}
```

### 泛型支持

```typescript
// 定义接口类型
interface User {
  id: number;
  name: string;
  email: string;
}

// 使用泛型获取类型安全的响应
const users = await get<User[]>('/users');
const user = await post<User>('/users', userData);
```

## 最佳实践

1. **使用 TypeScript 类型**: 为 API 响应定义接口类型
2. **统一错误处理**: 在组件中使用 try-catch 处理请求错误
3. **环境配置**: 使用环境变量配置不同环境的 API 地址
4. **拦截器扩展**: 根据项目需求扩展拦截器功能

## 示例代码

查看 `request.example.ts` 文件获取更多使用示例。 