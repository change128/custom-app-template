import React from 'react';
import { Card, Button, Space, Alert, Spin } from 'antd';
import { 
  useChartData, 
  useChartDataWithPolling, 
  useChartDataManual,
  useChartRequest 
} from '../../hooks';

/**
 * 图表 Hooks 使用示例组件
 * 展示各种图表请求 hooks 的使用方法
 */
const ChartExamples: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1>图表请求 Hooks 使用示例</h1>
      
      {/* 基础用法示例 */}
      <Card title="1. 基础图表数据 Hook" style={{ marginBottom: '20px' }}>
        <BasicChartExample />
      </Card>

      {/* 轮询示例 */}
      <Card title="2. 带轮询的图表数据 Hook" style={{ marginBottom: '20px' }}>
        <PollingChartExample />
      </Card>

      {/* 手动控制示例 */}
      <Card title="3. 手动控制的图表数据 Hook" style={{ marginBottom: '20px' }}>
        <ManualChartExample />
      </Card>

      {/* 预定义 Hook 示例 */}
      <Card title="4. 预定义的图表数据 Hook" style={{ marginBottom: '20px' }}>
        <PredefinedChartExample />
      </Card>

      {/* 通用请求 Hook 示例 */}
      <Card title="5. 通用图表请求 Hook" style={{ marginBottom: '20px' }}>
        <CustomChartExample />
      </Card>
    </div>
  );
};

// 基础用法示例
const BasicChartExample: React.FC = () => {
  const { data, loading, error, refresh } = useChartData();

  return (
    <div>
      <Space style={{ marginBottom: '16px' }}>
        <Button onClick={refresh} loading={loading}>
          刷新数据
        </Button>
        <span>状态: {loading ? '加载中' : error ? '错误' : '已加载'}</span>
      </Space>
      
      {loading && <Spin />}
      {error && <Alert message="加载失败" description={error.message} type="error" />}
      {data && (
        <div>
          <p>数据已加载，包含 {Object.keys(data).length} 个指标</p>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

// 轮询示例
const PollingChartExample: React.FC = () => {
  const { data, loading, error } = useChartDataWithPolling(10000); // 10秒轮询

  return (
    <div>
      <Alert 
        message="自动轮询" 
        description="每10秒自动更新数据，适用于实时监控场景" 
        type="info" 
        style={{ marginBottom: '16px' }}
      />
      
      {loading && <Spin />}
      {error && <Alert message="加载失败" description={error.message} type="error" />}
      {data && (
        <div>
          <p>实时数据 (每10秒更新)</p>
          <p>最后更新: {new Date().toLocaleTimeString()}</p>
        </div>
      )}
    </div>
  );
};

// 手动控制示例
const ManualChartExample: React.FC = () => {
  const { data, loading, error, run } = useChartDataManual();

  return (
    <div>
      <Space style={{ marginBottom: '16px' }}>
        <Button onClick={() => run()} loading={loading}>
          手动获取数据
        </Button>
        <span>状态: {loading ? '请求中' : error ? '请求失败' : data ? '已获取' : '未获取'}</span>
      </Space>
      
      {loading && <Spin />}
      {error && <Alert message="请求失败" description={error.message} type="error" />}
      {data && (
        <div>
          <p>手动获取的数据</p>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

// 预定义 Hook 示例
const PredefinedChartExample: React.FC = () => {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      // 这里可以直接调用 service 或使用其他方式获取数据
      const mockData = {
        pv: [{ time: Date.now() / 1000, value: Math.random() * 1000, status: 'GOOD' }],
        uv: [{ time: Date.now() / 1000, value: Math.random() * 500, status: 'GOOD' }],
        mv: [{ time: Date.now() / 1000, value: Math.random() * 800, status: 'GOOD' }]
      };
      setData(mockData);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Space style={{ marginBottom: '16px' }}>
        <Button onClick={refresh} loading={loading}>
          刷新趋势图数据
        </Button>
        <span>直接请求数据（已移除 ahooks 依赖）</span>
      </Space>
      
      {loading && <Spin />}
      {error && <Alert message="加载失败" description={error.message} type="error" />}
      {data && (
        <div>
          <p>趋势图数据已加载</p>
          <p>指标: {Object.keys(data).join(', ')}</p>
        </div>
      )}
    </div>
  );
};

// 通用请求 Hook 示例
const CustomChartExample: React.FC = () => {
  const { data, loading, error, run } = useChartRequest({
    url: '/mock/6898ae3f0df2206acccd9e87/supos-mock-api/chart/data',
    method: 'GET',
    cacheKey: 'custom-chart-example',
    staleTime: 2 * 60 * 1000, // 2分钟缓存
    retryCount: 2,
    onSuccess: (data) => console.log('自定义请求成功:', data),
    onError: (error) => console.error('自定义请求失败:', error),
  });

  return (
    <div>
      <Space style={{ marginBottom: '16px' }}>
        <Button onClick={() => run()} loading={loading}>
          自定义请求
        </Button>
        <span>配置: 2分钟缓存, 2次重试</span>
      </Space>
      
      {loading && <Spin />}
      {error && <Alert message="请求失败" description={error.message} type="error" />}
      {data && (
        <div>
          <p>自定义配置的请求结果</p>
          <p>缓存键: custom-chart-example</p>
        </div>
      )}
    </div>
  );
};

export default ChartExamples; 