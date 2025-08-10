import { useRequest } from 'ahooks';
import { request } from '../utils/request';
import { getMockChartData } from '../service';

interface UseChartRequestOptions<TData = unknown, TParams = unknown> {
  // API 接口地址
  url: string;
  // 请求方法
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  // 请求参数
  params?: TParams;
  // 请求头
  headers?: Record<string, string>;
  // 是否自动请求数据
  autoFetch?: boolean;
  // 请求间隔（毫秒），用于轮询
  pollingInterval?: number;
  // 是否启用轮询
  enablePolling?: boolean;
  // 请求失败重试次数
  retryCount?: number;
  // 请求失败重试间隔（毫秒）
  retryInterval?: number;
  // 数据转换函数
  transform?: (data: any) => TData;
  // 成功回调
  onSuccess?: (data: TData, params: TParams) => void;
  // 错误回调
  onError?: (error: Error, params: TParams) => void;
  // 缓存键
  cacheKey?: string;
  // 数据过期时间（毫秒）
  staleTime?: number;
  // 依赖项变化时是否重新请求
  refreshDeps?: any[];
  // 是否启用模拟数据回退
  enableMockFallback?: boolean;
}

/**
 * 通用图表请求 Hook
 * 基于 ahooks useRequest 封装，支持自定义 API 接口和参数
 */
export const useChartRequest = <TData = unknown, TParams = unknown>(
  options: UseChartRequestOptions<TData, TParams>
) => {
  const {
    url,
    method = 'GET',
    params: defaultParams,
    headers = {},
    autoFetch = true,
    pollingInterval = 0,
    enablePolling = false,
    retryCount = 3,
    retryInterval = 1000,
    transform,
    onSuccess,
    onError,
    cacheKey,
    staleTime = 5 * 60 * 1000, // 5分钟内数据不重新请求
    refreshDeps = [],
    enableMockFallback = true,
  } = options;

  return useRequest<TData, [TParams]>(
    async (requestParams: TParams) => {
      const finalParams = { ...defaultParams, ...requestParams };
      
      try {
        const response = await request(url, {
          method,
          params: method === 'GET' ? finalParams : undefined,
          data: method !== 'GET' ? finalParams : undefined,
          headers,
        });

        // 处理嵌套的data字段
        let processedData = response;
        if (response && typeof response === 'object' && 'data' in response) {
          processedData = response.data;
        }

        // 应用数据转换
        const result = transform ? transform(processedData) : processedData;
        return result;
      } catch (error) {
        console.warn('真实API请求失败，尝试使用模拟数据:', error);
        
        // 如果启用了模拟数据回退，则使用模拟数据
        if (enableMockFallback) {
          const mockResponse = await getMockChartData();
          const mockData = mockResponse.data as TData;
          return transform ? transform(mockData) : mockData;
        }
        
        // 否则抛出错误
        throw error;
      }
    },
    {
      // 自动请求
      manual: !autoFetch,
      // 默认参数
      defaultParams: defaultParams ? [defaultParams] : undefined,
      // 轮询配置
      pollingInterval: enablePolling ? pollingInterval : 0,
      // 重试配置
      retryCount,
      retryInterval,
      // 错误处理
      onError: (error, params) => {
        console.error('图表数据请求失败:', error, params);
        onError?.(error, params);
      },
      // 成功回调
      onSuccess: (data, params) => {
        console.log('图表数据请求成功:', data, params);
        onSuccess?.(data, params);
      },
      // 缓存配置
      cacheKey,
      staleTime,
      // 依赖项变化时重新请求
      refreshDeps,
    }
  );
};

/**
 * 创建特定图表的请求 Hook 工厂函数
 */
export const createChartHook = <TData = unknown, TParams = unknown>(
  url: string,
  defaultOptions: Partial<UseChartRequestOptions<TData, TParams>> = {}
) => {
  return (options: Partial<UseChartRequestOptions<TData, TParams>> = {}) => {
    return useChartRequest<TData, TParams>({
      url,
      ...defaultOptions,
      ...options,
    });
  };
};

/**
 * 预定义的图表 Hook
 */
export const useTrendChartData = createChartHook('/mock/6898ae3f0df2206acccd9e87/supos-mock-api/chart/data', {
  method: 'GET',
  autoFetch: true,
  cacheKey: 'trend-chart-data',
  enableMockFallback: true,
});

export const useBarChartData = createChartHook('/mock/6898ae3f0df2206acccd9e87/supos-mock-api/chart/bar', {
  method: 'GET',
  autoFetch: true,
  cacheKey: 'bar-chart-data',
  enableMockFallback: true,
});

export const usePieChartData = createChartHook('/mock/6898ae3f0df2206acccd9es/supos-mock-api/chart/pie', {
  method: 'GET',
  autoFetch: true,
  cacheKey: 'pie-chart-data',
  enableMockFallback: true,
}); 