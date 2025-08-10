import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { Card, Spin, Alert, Button, Space, Checkbox } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { getChartData } from '../../service';

interface DataPoint {
  time: number;
  value: number;
  status: string;
}

interface ChartData {
  pv: DataPoint[];
  uv: DataPoint[];
  mv: DataPoint[];
}

const TrendChart: React.FC = () => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['pv', 'uv', 'mv']);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
      // 获取图表数据
  const fetchChartData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log(111);
      
      const response = await getChartData();
      setChartData(response.data);
      // 图表更新由 useEffect 处理，这里不需要手动更新
    } catch (err) {
      setError(err instanceof Error ? err : new Error('获取数据失败'));
    } finally {
      setLoading(false);
    }
  };

  // 刷新数据
  const refresh = () => {
    fetchChartData();
  };

  // 初始化图表
  const initChart = () => {
    if (chartRef.current) {
      chartInstance.current = echarts.init(chartRef.current);
      
      // 响应式处理
      window.addEventListener('resize', handleResize);
    }
  };

  // 获取图表配置
  const getChartOption = () => {
    if (!chartData) return {};

    // 只获取选中指标的时间点并排序
    const allTimes = new Set<number>();
    selectedMetrics.forEach(metric => {
      const metricData = (chartData as any)[metric];
      if (metricData && Array.isArray(metricData)) {
        metricData.forEach((point: DataPoint) => allTimes.add(point.time));
      }
    });
    const sortedTimes = Array.from(allTimes).sort((a, b) => a - b);

    // 如果没有时间数据，返回空配置
    if (sortedTimes.length === 0) {
      return {
        title: {
          text: '数据趋势图',
          left: 'center',
          textStyle: {
            fontSize: 18,
            fontWeight: 'bold',
          },
          subtext: '暂无数据',
          subtextStyle: {
            fontSize: 12,
            color: '#666',
          },
        },
        graphic: {
          type: 'text',
          left: 'center',
          top: 'middle',
          style: {
            text: '暂无数据',
            fontSize: 16,
            fill: '#999',
          },
        },
      };
    }

    // 格式化时间显示
    const timeLabels = sortedTimes.map(timestamp => {
      const date = new Date(timestamp * 1000);
      return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
    });

    // 创建系列数据 - 只包含选中的指标
    const series = selectedMetrics.map(metric => {
      const metricData = (chartData as any)[metric];
      const data = sortedTimes.map(timestamp => {
        if (metricData && Array.isArray(metricData)) {
          const point = metricData.find((p: DataPoint) => p.time === timestamp);
          return point ? point.value : null;
        }
        return null;
      });

      return {
        name: getMetricDisplayName(metric),
        type: 'line',
        data: data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: {
          width: 3,
        },
        itemStyle: {
          color: getMetricColor(metric),
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: `${getMetricColor(metric)}30` },
              { offset: 1, color: `${getMetricColor(metric)}10` },
            ],
          },
        },
        emphasis: {
          focus: 'series',
        },
      };
    });

    return {
      title: {
        text: '数据趋势图',
        left: 'center',
        textStyle: {
          fontSize: 18,
          fontWeight: 'bold',
        },
        subtext: `显示时间: ${timeLabels[0]} - ${timeLabels[timeLabels.length - 1]}`,
        subtextStyle: {
          fontSize: 12,
          color: '#666',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985',
          },
        },
        formatter: function(params: unknown[]) {
          const timeIndex = (params[0] as { dataIndex: number }).dataIndex;
          const timeLabel = timeLabels[timeIndex];
          let result = `<div style="font-weight: bold; margin-bottom: 8px;">${timeLabel}</div>`;
          
          // 只显示选中指标的数据
          params.forEach((param: unknown) => {
            const typedParam = param as {
              value: number | null;
              seriesName: string;
              marker: string;
              color: string;
            };
            if (typedParam.value !== null) {
              const status = getStatusDisplay(typedParam.seriesName, typedParam.value);
              result += `
                <div style="display: flex; justify-content: space-between; margin: 4px 0;">
                  <span>${typedParam.marker}${typedParam.seriesName}:</span>
                  <span style="font-weight: bold; color: ${typedParam.color};">${typedParam.value}</span>
                  <span style="color: #52c41a; font-size: 12px;">${status}</span>
                </div>
              `;
            }
          });
          return result;
        },
      },
      legend: {
        data: selectedMetrics.map(metric => getMetricDisplayName(metric)),
        top: 60,
        show: false,
        left: 'center',
        type: 'scroll',
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '20%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: timeLabels,
        axisLine: {
          lineStyle: {
            color: '#ddd',
          },
        },
        axisLabel: {
          color: '#666',
          rotate: 45,
          fontSize: 12,
        },
        axisTick: {
          alignWithLabel: true,
        },
      },
      yAxis: {
        type: 'value',
        axisLine: {
          lineStyle: {
            color: '#ddd',
          },
        },
        axisLabel: {
          color: '#666',
        },
        splitLine: {
          lineStyle: {
            color: '#f0f0f0',
          },
        },
        name: '数值',
        nameTextStyle: {
          color: '#666',
        },
      },
      series: series,
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100,
        },
        {
          show: true,
          type: 'slider',
          top: '90%',
          start: 0,
          end: 100,
          height: 20,
        },
      ],
      toolbox: {
        feature: {
          dataZoom: {
            yAxisIndex: 'none',
          },
          restore: {},
          saveAsImage: {},
        },
        right: 20,
        top: 20,
      },
    };
  };

  // 获取指标显示名称
  const getMetricDisplayName = (metric: string) => {
    const names: Record<string, string> = {
      pv: '页面浏览量 (PV)',
      uv: '独立访客数 (UV)',
      mv: '移动端访问量 (MV)',
    };
    return names[metric] || metric.toUpperCase();
  };

  // 获取指标颜色
  const getMetricColor = (metric: string) => {
    const colors: Record<string, string> = {
      pv: '#1890ff',
      uv: '#52c41a',
      mv: '#faad14',
    };
    return colors[metric] || '#722ed1';
  };

  // 获取状态显示
  const getStatusDisplay = (_metricName: string, _value: number) => {
    // 这里可以根据业务逻辑返回不同的状态
    return 'GOOD';
  };

  // 处理窗口大小变化
  const handleResize = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };

  // 下载图表
  const downloadChart = () => {
    if (chartInstance.current) {
      const url = chartInstance.current.getDataURL({
        type: 'png',
        pixelRatio: 2,
        backgroundColor: '#fff',
      });
      
      const link = document.createElement('a');
      link.download = '数据趋势图.png';
      link.href = url;
      link.click();
    }
  };

  // 指标选择变化
  const handleMetricChange = (checkedValues: string[]) => {
    console.log('指标选择变化:', checkedValues);
    setSelectedMetrics(checkedValues);
    // 图表更新由 useEffect 处理，这里不需要手动更新
  };

  // 组件挂载时初始化
  useEffect(() => {
    initChart();
    fetchChartData();

    // 清理函数
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // 当 selectedMetrics 或 chartData 变化时更新图表
  useEffect(() => {
    if (chartInstance.current && chartData) {
      const option = getChartOption();
      chartInstance.current.setOption(option, { notMerge: true, replaceMerge: ['series'] });
    }
  }, [selectedMetrics, chartData]);

  // 专门处理图表初始化后的首次数据设置
  useEffect(() => {
    if (chartInstance.current && chartData && !loading) {
      const option = getChartOption();
      chartInstance.current.setOption(option);
    }
  }, [chartData, loading]);

  return (
    <Card
      title="数据趋势图"
      extra={
        <Space>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#666', fontSize: '14px' }}>选择指标:</span>
            <Checkbox.Group
              value={selectedMetrics}
              onChange={handleMetricChange}
              options={[
                { 
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div 
                        style={{ 
                          width: '16px', 
                          height: '16px', 
                          backgroundColor: getMetricColor('pv'),
                          borderRadius: '2px',
                          border: '1px solid #d9d9d9',
                          flexShrink: 0
                        }} 
                      />
                      <span>页面浏览量 (PV)</span>
                    </div>
                  ), 
                  value: 'pv' 
                },
                { 
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div 
                        style={{ 
                          width: '16px', 
                          height: '16px', 
                          backgroundColor: getMetricColor('uv'),
                          borderRadius: '2px',
                          border: '1px solid #d9d9d9',
                          flexShrink: 0
                        }} 
                      />
                      <span>独立访客数 (UV)</span>
                    </div>
                  ), 
                  value: 'uv' 
                },
                { 
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div 
                        style={{ 
                          width: '16px', 
                          height: '16px', 
                          backgroundColor: getMetricColor('mv'),
                          borderRadius: '2px',
                          border: '1px solid #d9d9d9',
                          flexShrink: 0
                        }} 
                      />
                      <span>移动端访问量 (MV)</span>
                    </div>
                  ), 
                  value: 'mv' 
                },
              ]}
            />
          </div>
          <Button
            icon={<DownloadOutlined />}
            onClick={downloadChart}
            disabled={!chartData}
          >
            下载
          </Button>
        </Space>
      }
    >
      {error && (
        <Alert
          message="数据加载失败"
          description={error.message || '获取数据失败'}
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      
      <div style={{ position: 'relative' }}>
        <div
          ref={chartRef}
          key={`chart-${selectedMetrics.join('-')}`}
          style={{
            width: '100%',
            height: '500px',
            minHeight: '500px',
          }}
        />
        
        {loading && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
            }}
          >
            <Spin size="large" />
          </div>
        )}
        
        {!loading && !chartData && !error && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#999',
            }}
          >
            暂无数据
          </div>
        )}
      </div>
    </Card>
  );
};

export default TrendChart; 