import { request, get, post, put, del } from './request';

// 定义接口类型
interface User {
  id: number;
  name: string;
  email: string;
}

interface CreateUserData {
  name: string;
  email: string;
}

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 使用主要的 request 方法
export const exampleUsage = async () => {
  try {
    // GET 请求 - 获取用户列表
    const users = await request<User[]>('/users', { method: 'GET' });
    console.log('Users:', users);

    // POST 请求 - 创建用户
    const newUser = await request<User>('/users', { method: 'POST' }, {
      name: 'John Doe',
      email: 'john@example.com'
    });
    console.log('New user:', newUser);

    // PUT 请求 - 更新用户
    const updatedUser = await request<User>('/users/1', { method: 'PUT' }, {
      name: 'John Updated',
      email: 'john.updated@example.com'
    });
    console.log('Updated user:', updatedUser);

    // DELETE 请求 - 删除用户
    await request('/users/1', { method: 'DELETE' });
    console.log('User deleted');

  } catch (error) {
    console.error('Request failed:', error);
  }
};

// 使用便捷方法
export const convenientMethods = async () => {
  try {
    // GET 请求
    const users = await get<User[]>('/users');
    console.log('Users:', users);

    // 带参数的 GET 请求
    const filteredUsers = await get<User[]>('/users', { 
      page: 1, 
      limit: 10 
    });
    console.log('Filtered users:', filteredUsers);

    // POST 请求
    const newUser = await post<User>('/users', {
      name: 'Jane Doe',
      email: 'jane@example.com'
    });
    console.log('New user:', newUser);

    // PUT 请求
    const updatedUser = await put<User>('/users/1', {
      name: 'Jane Updated',
      email: 'jane.updated@example.com'
    });
    console.log('Updated user:', updatedUser);

    // DELETE 请求
    await del('/users/1');
    console.log('User deleted');

  } catch (error) {
    console.error('Request failed:', error);
  }
};

// 带自定义选项的请求
export const customOptions = async () => {
  try {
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

  } catch (error) {
    console.error('Request failed:', error);
  }
};

// 错误处理示例
export const errorHandling = async () => {
  try {
    const user = await get<User>('/users/999'); // 假设这个用户不存在
    console.log('User:', user);
  } catch (error: any) {
    if (error.status === 404) {
      console.error('用户不存在');
    } else if (error.status === 401) {
      console.error('未授权，请重新登录');
    } else if (error.status === 500) {
      console.error('服务器错误');
    } else {
      console.error('请求失败:', error.message);
    }
  }
}; 