import React, { useState } from 'react';
import type { MenuProps } from 'antd';
import { Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { HomeOutlined, InfoCircleOutlined } from '@ant-design/icons';

type MenuItem = Required<MenuProps>['items'][number];

const App: React.FC = () => {
    const location = useLocation();
    const [current, setCurrent] = useState(location.pathname);

    const onClick: MenuProps['onClick'] = (e) => {
        console.log('click ', e);
        setCurrent(e.key);
    };

    const items: MenuItem[] = [
        {
            key: '/',
            icon: <HomeOutlined />,
            label: <Link to="/">首页</Link>,
        },
        {
            key: '/page1',
            icon: <HomeOutlined />,
            label: <Link to="/page1">页面1</Link>,
        },
        {
            key: '/page2',
            icon: <InfoCircleOutlined />,
            label: <Link to="/page2">关于</Link>,
        },
    ];

    return <Menu 
        onClick={onClick} 
        selectedKeys={[current]} 
        items={items}
        mode="inline"
        theme="light"
    />;
};

export default App;