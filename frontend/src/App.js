import React, { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { BrowserRouter } from 'react-router-dom';
import { Layout, Menu, theme } from 'antd';
import {
  DashboardOutlined,
  CarOutlined,
  UserOutlined,
  FormOutlined,
  MoneyCollectOutlined,
  ToolOutlined,
  FileTextOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import Dashboard from './pages/Dashboard';
import Machinery from './pages/Machinery';
import Farmers from './pages/Farmers';
import Drivers from './pages/Drivers';
import Orders from './pages/Orders';
import Subsidies from './pages/Subsidies';
import Maintenance from './pages/Maintenance';
import Repairs from './pages/Repairs';
import Reports from './pages/Reports';

const { Header, Sider, Content } = Layout;

const menuItems = [
  {
    key: '/',
    icon: <DashboardOutlined />,
    label: '仪表板',
    path: '/',
  },
  {
    key: '/machinery',
    icon: <CarOutlined />,
    label: '农机管理',
    path: '/machinery',
  },
  {
    key: '/drivers',
    icon: <TeamOutlined />,
    label: '驾驶员管理',
    path: '/drivers',
  },
  {
    key: '/farmers',
    icon: <UserOutlined />,
    label: '农户管理',
    path: '/farmers',
  },
  {
    key: '/orders',
    icon: <FormOutlined />,
    label: '订单管理',
    path: '/orders',
  },
  {
    key: '/subsidies',
    icon: <MoneyCollectOutlined />,
    label: '补贴管理',
    path: '/subsidies',
  },
  {
    key: '/maintenance',
    icon: <SettingOutlined />,
    label: '保养管理',
    path: '/maintenance',
  },
  {
    key: '/repairs',
    icon: <ToolOutlined />,
    label: '维修管理',
    path: '/repairs',
  },
  {
    key: '/reports',
    icon: <FileTextOutlined />,
    label: '报表管理',
    path: '/reports',
  },
];

function AppContent() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        theme="dark"
      >
        <div style={{
          height: '64px',
          margin: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: collapsed ? '14px' : '18px',
          fontWeight: 'bold',
        }}>
          {collapsed ? '农机' : '农机租赁管理系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems.map(item => ({
            key: item.path,
            icon: item.icon,
            label: <Link to={item.path}>{item.label}</Link>,
          }))}
        />
      </Sider>
      <Layout>
        <Header style={{
          padding: '0 24px',
          background: colorBgContainer,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ fontSize: '18px', fontWeight: '600' }}>
            {menuItems.find(item => item.path === location.pathname)?.label || '仪表板'}
          </div>
          <div style={{ color: '#666' }}>
            管理员 | {new Date().toLocaleDateString('zh-CN')}
          </div>
        </Header>
        <Content style={{
          margin: '24px',
          padding: '24px',
          background: colorBgContainer,
          minHeight: 280,
          borderRadius: '8px',
        }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/machinery" element={<Machinery />} />
            <Route path="/drivers" element={<Drivers />} />
            <Route path="/farmers" element={<Farmers />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/subsidies" element={<Subsidies />} />
            <Route path="/maintenance" element={<Maintenance />} />
            <Route path="/repairs" element={<Repairs />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;