import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/Layout';
import Page1 from '../pages/Page1';
import Page2 from '../pages/Page2';

// 创建路由实例
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Page1 />,
      },
      {
        path: 'page1',
        element: <Page1 />,
      },
      {
        path: 'page2',
        element: <Page2 />,
      },
    ],
  },
]); 