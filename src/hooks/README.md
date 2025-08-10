# 图表请求 Hooks

基于 ahooks 封装的统一图表请求管理 hooks，提供完整的图表数据请求、缓存、轮询、重试等功能。

## 功能特性

- ✅ 自动请求管理
- ✅ 数据缓存
- ✅ 轮询更新
- ✅ 错误重试
- ✅ 加载状态管理
- ✅ 类型安全
- ✅ 灵活配置

## 基础用法

### 1. useChartData - 基础图表数据 Hook

```tsx
import { useChartData } from '@/hooks';

const MyChart = () => {
  const { data, loading, error, refresh } = useChartData();
  
  if (loading) return <Spin />;
  if (error) return <Alert message={error.message} />;
  
  return (
    <div>
      <Button onClick={refresh}>刷新</Button>
      {/* 渲染图表 */}
    </div>
  );
};
```

### 2. useChartDataWithPolling - 带轮询的图表数据 Hook

```tsx
import { useChartDataWithPolling } from '@/hooks';

const RealTimeChart = () => {
  // 每30秒自动更新数据
  const { data, loading, error } = useChartDataWithPolling(30000);
  
  return (
    <div>
      {/* 实时更新的图表 */}
    </div>
  );
};
```

### 3. useChartDataManual - 手动控制的图表数据 Hook

```tsx
import { useChartDataManual } from '@/hooks';

const ManualChart = () => {
  const { data, loading, error, run } = useChartDataManual();
  
  const handleFetch = () => {
    run(); // 手动触发请求
  };
  
  return (
    <div>
      <Button onClick={handleFetch} loading={loading}>
        获取数据
      </Button>
      {/* 图表内容 */}
    </div>
  );
};
```

## 高级用法

### 1. useChartRequest - 通用图表请求 Hook

```tsx
import { useChartRequest } from '@/hooks';

const CustomChart = () => {
  const { data, loading, error, run } = useChartRequest({
    url: '/api/chart/data',
    method: 'POST',
    params: { type: 'trend' },
    enablePolling: true,
    pollingInterval: 10000,
    retryCount: 5,
    transform: (response) => response.data,
    onSuccess: (data) => console.log('数据获取成功:', data),
    onError: (error) => console.error('数据获取失败:', error),
  });
  
  return (
    <div>
      {/* 自定义图表 */}
    </div>
  );
};
```

### 2. createChartHook - 创建特定图表的 Hook

```tsx
import { createChartHook } from '@/hooks';

// 创建趋势图 Hook
const useTrendChart = createChartHook('/api/trend-chart', {
  method: 'GET',
  cacheKey: 'trend-chart',
  staleTime: 5 * 60 * 1000, // 5分钟缓存
});

// 创建柱状图 Hook
const useBarChart = createChartHook('/api/bar-chart', {
  method: 'GET',
  cacheKey: 'bar-chart',
  enablePolling: true,
  pollingInterval: 20000,
});

const MyDashboard = () => {
  const trendData = useTrendChart();
  const barData = useBarChart();
  
  return (
    <div>
      {/* 趋势图 */}
      {/* 柱状图 */}
    </div>
  );
};
```

### 3. 预定义的图表 Hooks

```tsx
import { 
  useTrendChartData, 
  useBarChartData, 
  usePieChartData 
} from '@/hooks';

const Dashboard = () => {
  const trendChart = useTrendChartData();
  const barChart = useBarChartData();
  const pieChart = usePieChartData();
  
  return (
    <div>
      {/* 使用预定义的图表数据 */}
    </div>
  );
};
```

## 配置选项

### UseChartRequestOptions

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| url | string | - | API 接口地址 |
| method | string | 'GET' | 请求方法 |
| params | object | - | 请求参数 |
| headers | object | {} | 请求头 |
| autoFetch | boolean | true | 是否自动请求 |
| pollingInterval | number | 0 | 轮询间隔（毫秒） |
| enablePolling | boolean | false | 是否启用轮询 |
| retryCount | number | 3 | 重试次数 |
| retryInterval | number | 1000 | 重试间隔（毫秒） |
| transform | function | - | 数据转换函数 |
| onSuccess | function | - | 成功回调 |
| onError | function | - | 错误回调 |
| cacheKey | string | - | 缓存键 |
| staleTime | number | 300000 | 数据过期时间（毫秒） |
| refreshDeps | array | [] | 依赖项变化时重新请求 |

## 返回值

### UseChartRequestReturn

| 属性 | 类型 | 说明 |
|------|------|------|
| data | TData \| null | 图表数据 |
| loading | boolean | 加载状态 |
| error | Error \| null | 错误信息 |
| refresh | function | 手动刷新数据 |
| run | function | 手动请求数据 |
| cancel | function | 取消请求 |
| fetching | boolean | 是否正在请求 |
| params | TParams \| undefined | 请求参数 |

## 最佳实践

1. **合理使用缓存**: 对于不经常变化的数据，设置适当的 `staleTime`
2. **轮询控制**: 根据业务需求设置合适的轮询间隔，避免频繁请求
3. **错误处理**: 使用 `onError` 回调进行统一的错误处理
4. **数据转换**: 使用 `transform` 函数统一处理 API 响应格式
5. **类型安全**: 为数据定义明确的 TypeScript 接口

## 注意事项

- 确保在组件卸载时调用 `cancel()` 取消未完成的请求
- 轮询功能会持续运行，注意在不需要时及时停止
- 缓存功能基于 `cacheKey`，确保不同图表使用不同的缓存键
- 重试功能默认启用，可以通过 `retryCount: 0` 禁用 