import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, Method } from 'axios';

// 创建 axios 实例
const instance: AxiosInstance = axios.create({
  timeout: 10000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    // 在发送请求之前做些什么
    console.log('Request:', config.method?.toUpperCase(), config.url);
    
    // 可以在这里添加 token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    // 对请求错误做些什么
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
instance.interceptors.response.use(
  (response: AxiosResponse) => {
    // 对响应数据做点什么
    console.log('Response:', response.status, response.config.url);
    
    // 这里可以根据后端的响应结构进行调整
    const { data } = response;
    
    // 如果后端返回的数据结构是 { code: 200, message: 'success', data: {...} }
    if (data && typeof data.code === 'number') {
      if (data.code === 200) {
        return data.data;
      } else {
        // 业务错误
        const error = new Error(data.message || '请求失败');
        (error as any).code = data.code;
        return Promise.reject(error);
      }
    }
    
    return data;
  },
  (error) => {
    // 对响应错误做点什么
    console.error('Response Error:', error);
    
    if (error.response) {
      // 服务器返回了错误状态码
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // 未授权，清除 token 并跳转到登录页
          localStorage.removeItem('token');
          // 可以在这里添加路由跳转逻辑
          break;
        case 403:
          // 禁止访问
          console.error('禁止访问');
          break;
        case 404:
          // 请求的资源不存在
          console.error('请求的资源不存在');
          break;
        case 500:
          // 服务器内部错误
          console.error('服务器内部错误');
          break;
        default:
          console.error(`请求失败: ${status}`);
      }
      
      // 返回错误信息
      const errorMessage = data?.message || `请求失败 (${status})`;
      const customError = new Error(errorMessage);
      (customError as any).status = status;
      (customError as any).data = data;
      return Promise.reject(customError);
    } else if (error.request) {
      // 请求已发出但没有收到响应
      console.error('网络错误，请检查网络连接');
      return Promise.reject(new Error('网络错误，请检查网络连接'));
    } else {
      // 其他错误
      console.error('请求配置错误:', error.message);
      return Promise.reject(error);
    }
  }
);

// 定义请求选项接口
export interface RequestOptions {
  method?: Method;
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
  [key: string]: any;
}

// 主要的 request 方法
export const request = async <T = any>(
  url: string,
  options: RequestOptions = {},
  data?: any
): Promise<T> => {
  const { method = 'GET', ...restOptions } = options;
  
  const config: AxiosRequestConfig = {
    url,
    method,
    ...restOptions,
  };
  
  // 根据请求方法处理数据
  if (method.toUpperCase() === 'GET') {
    config.params = data;
  } else {
    config.data = data;
  }
  
  try {
    const response = await instance(config);
    return response as T;
  } catch (error) {
    // 错误已经在拦截器中处理过了，这里直接抛出
    throw error;
  }
};

// 便捷方法
export const get = <T = any>(url: string, params?: any, options?: RequestOptions): Promise<T> => {
  return request<T>(url, { ...options, method: 'GET' }, params);
};

export const post = <T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> => {
  return request<T>(url, { ...options, method: 'POST' }, data);
};

export const put = <T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> => {
  return request<T>(url, { ...options, method: 'PUT' }, data);
};

export const del = <T = any>(url: string, options?: RequestOptions): Promise<T> => {
  return request<T>(url, { ...options, method: 'DELETE' });
};

export const patch = <T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> => {
  return request<T>(url, { ...options, method: 'PATCH' }, data);
};

// 导出 axios 实例，以便需要时直接使用
export { instance as axios };

export default request;