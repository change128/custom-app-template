import { request } from '../utils/request';

const prefix = "/mock/6898ae3f0df2206acccd9e87/supos-mock-api"

export const getChartData = () => {
    return request(`${prefix}/chart/data`, {
        method: 'GET',
    });
}

// 模拟数据服务，当真实API不可用时使用
export const getMockChartData = () => {
    // 生成模拟数据
    const now = Math.floor(Date.now() / 1000);
    const dataPoints = [];
    
    // 生成过去24小时的数据点
    for (let i = 23; i >= 0; i--) {
        const timestamp = now - (i * 3600);
        dataPoints.push({
            time: timestamp,
            value: Math.floor(Math.random() * 1000) + 100,
            status: 'GOOD'
        });
    }
    
    return Promise.resolve({
        data: {
            pv: dataPoints.map(point => ({
                ...point,
                value: Math.floor(Math.random() * 5000) + 1000
            })),
            uv: dataPoints.map(point => ({
                ...point,
                value: Math.floor(Math.random() * 2000) + 500
            })),
            mv: dataPoints.map(point => ({
                ...point,
                value: Math.floor(Math.random() * 3000) + 800
            }))
        }
    });
}