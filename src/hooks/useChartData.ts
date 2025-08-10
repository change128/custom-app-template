import { useRequest } from 'ahooks';
import { getChartData, getMockChartData } from '../service';

interface DataPoint {
  time: number;
  value: number;
  status: string;
}

interface ChartResponse {
  data: {
    pv: DataPoint[];
    uv: DataPoint[];
    mv: DataPoint[];
  };
}

interface UseChartDataOptions {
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
  // 是否启用模拟数据回退
  enableMockFallback?: boolean;
}

interface UseChartDataReturn {
  // 图表数据
  data: ChartResponse['data'] | null;
  // 加载状态
  loading: boolean;
  // 错误信息
  error: Error | null;
  // 手动刷新数据
  refresh: () => void;
  // 手动请求数据
  run: (params?: unknown) => void;
  // 取消请求
  cancel: () => void;
  // 是否正在请求
  fetching: boolean;
  // 是否使用模拟数据
  isMockData: boolean;
}

/**
 * 图表数据请求 Hook
 * 基于 ahooks useRequest 封装，提供统一的图表数据请求管理
 */
export const useChartData = (options: UseChartDataOptions = {}): UseChartDataReturn => {
  const {
    autoFetch = true,
    pollingInterval = 0,
    enablePolling = false,
    retryCount = 3,
    retryInterval = 1000,
    enableMockFallback = true,
  } = options;

  const {
    data,
    loading,
    error,
    refresh,
    run,
    cancel,
    fetching,
  } = useRequest<ChartResponse['data']>(
    async (): Promise<ChartResponse['data']> => {
      try {
        // 首先尝试真实API
        const response = await getChartData();
        return response.data || response;
      } catch (error) {
        console.warn('真实API请求失败，尝试使用模拟数据:', error);
        
        // 如果启用了模拟数据回退，则使用模拟数据
        if (enableMockFallback) {
          const mockResponse = await getMockChartData();
          return mockResponse.data;
        }
        
        // 否则抛出错误
        throw error;
      }
    },
    {
      // 自动请求
      manual: !autoFetch,
      // 轮询配置
      pollingInterval: enablePolling ? pollingInterval : 0,
      // 重试配置
      retryCount,
      retryInterval,
      // 错误处理
      onError: (error) => {
        console.error('图表数据请求失败:', error);
      },
      // 成功回调
      onSuccess: (data) => {
        console.log('图表数据请求成功:', data);
      },
      // 缓存配置
      cacheKey: 'chart-data',
      staleTime: 5 * 60 * 1000, // 5分钟内数据不重新请求
    }
  );

  return {
    data: data || null,
    loading,
    error,
    refresh,
    run,
    cancel,
    fetching,
    isMockData: false, // 这里可以根据实际情况判断
  };
};

/**
 * 带轮询的图表数据 Hook
 * 适用于需要实时更新的图表场景
 */
export const useChartDataWithPolling = (pollingInterval: number = 30000) => {
  return useChartData({
    autoFetch: true,
    pollingInterval,
    enablePolling: true,
    retryCount: 3,
    retryInterval: 1000,
  });
};

/**
 * 手动控制的图表数据 Hook
 * 适用于需要用户手动触发的图表场景
 */
export const useChartDataManual = () => {
  return useChartData({
    autoFetch: false,
    enablePolling: false,
    retryCount: 3,
    retryInterval: 1000,
  });
}; 