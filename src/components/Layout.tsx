import React from 'react';
import { Outlet } from 'react-router-dom';
import { Layout as AntLayout } from 'antd';
import Menu from './Menu';

const Layout: React.FC = () => {
    return (
        <AntLayout style={{ minHeight: '100vh' }}>
            <AntLayout.Sider theme='light' width={200}>
                <div style={{ 
                    height: 64, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '18px', 
                    fontWeight: 'bold',
                    borderBottom: '1px solid #f0f0f0'
                }}>
                    React App
                </div>
                <Menu />
            </AntLayout.Sider>
            <AntLayout>
                <AntLayout.Content style={{ padding: '24px' }}>
                    <div style={{
                        background: '#fff',
                        minHeight: 280,
                        padding: 24,
                        borderRadius: 6,
                    }}>
                        <Outlet />
                    </div>
                </AntLayout.Content>
            </AntLayout>
        </AntLayout>
    );
};

export default Layout; 