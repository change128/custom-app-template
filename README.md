# React App Template

这是一个基于 React + TypeScript + Vite + Ant Design 的现代化应用模板，集成了完整的路由系统。

## 技术栈

- **React 18** - 最新的 React 特性
- **TypeScript** - 类型安全的 JavaScript
- **Vite** - 快速的构建工具
- **Ant Design** - 企业级 UI 组件库
- **React Router v6** - 客户端路由管理
- **Axios** - HTTP 客户端
- **ECharts** - 数据可视化图表库

## 项目结构

```
src/
├── components/          # 可复用组件
│   └── Layout.tsx      # 主布局组件
├── pages/              # 页面组件
│   ├── Home.tsx        # 首页
│   ├── About.tsx       # 关于页面
│   └── NotFound.tsx    # 404页面
├── routes/              # 路由配置
│   └── index.tsx       # 路由定义
├── utils/               # 工具函数
├── App.tsx             # 主应用组件
└── main.tsx            # 应用入口
```

## 路由系统

### 基础路由配置

路由配置位于 `src/routes/index.tsx` 文件中：

```tsx
import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/Layout';
import Home from '../pages/Home';
import About from '../pages/About';
import NotFound from '../pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'about',
        element: <About />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
]);
```

### 添加新路由

1. 在 `src/pages/` 目录下创建新的页面组件
2. 在 `src/routes/index.tsx` 中添加路由配置
3. 在 `src/components/Layout.tsx` 中添加导航菜单项

### 路由特性

- **嵌套路由** - 支持多级路由结构
- **布局组件** - 统一的页面布局和导航
- **404处理** - 自动处理未找到的页面
- **响应式设计** - 支持移动端和桌面端

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 代码检查

```bash
npm run lint
```

## 组件使用

### Layout 组件

Layout 组件提供了统一的页面布局，包括：
- 顶部导航栏
- 内容区域
- 底部页脚
- 响应式菜单

### 页面组件

每个页面组件都是独立的 React 组件，可以：
- 使用 Ant Design 组件
- 集成 ECharts 图表
- 发送 HTTP 请求
- 管理组件状态

## 样式系统

- 使用 Ant Design 的设计系统
- 支持主题定制
- 响应式布局
- CSS-in-JS 支持

## 部署

项目构建后会生成 `dist` 目录，包含所有静态资源，可以部署到任何静态文件服务器。

## 扩展建议

- 添加状态管理（Redux/Zustand）
- 集成测试框架（Jest/Vitest）
- 添加国际化支持
- 配置环境变量
- 添加错误边界处理
- 集成性能监控

## 许可证

MIT License
