import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, message, Spin, Empty } from 'antd';
import {
  CarOutlined,
  UserOutlined,
  FormOutlined,
  MoneyCollectOutlined,
  ToolOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { machineryApi, farmerApi, orderApi, maintenanceApi, repairApi, subsidyApi } from '../api';

const statusColors = {
  AVAILABLE: 'success',
  IN_OPERATION: 'processing',
  MAINTENANCE: 'warning',
  IN_REPAIR: 'warning',
  BROKEN: 'error',
  NEEDS_MAINTENANCE: 'orange',
};

const orderStatusColors = {
  PENDING: 'default',
  DISPATCHED: 'processing',
  IN_OPERATION: 'processing',
  COMPLETED: 'success',
  SETTLED: 'success',
  CANCELLED: 'default',
  FAILED: 'error',
  RE_DISPATCHED: 'processing',
};

const statusNames = {
  AVAILABLE: '可用',
  IN_OPERATION: '作业中',
  MAINTENANCE: '保养中',
  IN_REPAIR: '维修中',
  BROKEN: '故障',
  NEEDS_MAINTENANCE: '需保养',
};

const orderStatusNames = {
  PENDING: '待调度',
  DISPATCHED: '已调度',
  IN_OPERATION: '作业中',
  COMPLETED: '已完成',
  SETTLED: '已结算',
  CANCELLED: '已取消',
  FAILED: '故障',
  RE_DISPATCHED: '重新调度',
};

function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalMachinery: 0,
    availableMachinery: 0,
    totalFarmers: 0,
    totalOrders: 0,
    pendingOrders: 0,
    pendingMaintenance: 0,
    openRepairs: 0,
    pendingSubsidies: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [machineryStatus, setMachineryStatus] = useState([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [machineryRes, farmersRes, ordersRes, maintenanceRes, repairsRes, subsidiesRes] = await Promise.all([
        machineryApi.getAll(),
        farmerApi.getAll(),
        orderApi.getAll(),
        maintenanceApi.getPending(),
        repairApi.getOpen(),
        subsidyApi.getByStatus('PENDING'),
      ]);

      const machinery = machineryRes.data || [];
      const farmers = farmersRes.data || [];
      const orders = ordersRes.data || [];
      const maintenance = maintenanceRes.data || [];
      const repairs = repairsRes.data || [];
      const subsidies = subsidiesRes.data || [];

      const availableMachinery = machinery.filter(m => m.status === 'AVAILABLE').length;
      const pendingOrders = orders.filter(o => ['PENDING', 'DISPATCHED', 'IN_OPERATION', 'RE_DISPATCHED'].includes(o.status)).length;

      setStats({
        totalMachinery: machinery.length,
        availableMachinery,
        totalFarmers: farmers.length,
        totalOrders: orders.length,
        pendingOrders,
        pendingMaintenance: maintenance.length,
        openRepairs: repairs.length,
        pendingSubsidies: subsidies.length,
      });

      setRecentOrders(orders.slice(0, 10));
      setMachineryStatus(machinery.slice(0, 5));

    } catch (error) {
      message.error('加载数据失败：' + (error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const orderColumns = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '农户',
      dataIndex: 'farmerName',
      key: 'farmerName',
    },
    {
      title: '作业类型',
      dataIndex: 'operationType',
      key: 'operationType',
    },
    {
      title: '农机',
      dataIndex: 'machineryName',
      key: 'machineryName',
    },
    {
      title: '面积(亩)',
      dataIndex: 'plotArea',
      key: 'plotArea',
      width: 100,
    },
    {
      title: '总费用(元)',
      dataIndex: 'totalCost',
      key: 'totalCost',
      width: 120,
      render: (val) => val || '0.00',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={orderStatusColors[status] || 'default'}>
          {orderStatusNames[status] || status}
        </Tag>
      ),
    },
  ];

  const machineryColumns = [
    {
      title: '农机名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: '当前工时',
      dataIndex: 'currentHours',
      key: 'currentHours',
      render: (val) => `${val || 0} 小时`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={statusColors[status] || 'default'}>
          {statusNames[status] || status}
        </Tag>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={12} md={6} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="农机总数"
              value={stats.totalMachinery}
              prefix={<CarOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
              可用: <span style={{ color: '#52c41a' }}>{stats.availableMachinery}</span> 台
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="农户总数"
              value={stats.totalFarmers}
              prefix={<UserOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="订单总数"
              value={stats.totalOrders}
              prefix={<FormOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
              进行中: <span style={{ color: '#1890ff' }}>{stats.pendingOrders}</span> 个
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="待处理事项"
              value={stats.pendingMaintenance + stats.openRepairs + stats.pendingSubsidies}
              prefix={<ToolOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
              保养: {stats.pendingMaintenance} | 维修: {stats.openRepairs} | 补贴: {stats.pendingSubsidies}
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="最近订单" extra={<span style={{ color: '#666' }}>最近10条</span>}>
            {recentOrders.length > 0 ? (
              <Table
                columns={orderColumns}
                dataSource={recentOrders}
                rowKey="id"
                size="small"
                pagination={false}
                scroll={{ x: 800 }}
              />
            ) : (
              <Empty description="暂无订单数据" />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="农机状态概览">
            {machineryStatus.length > 0 ? (
              <Table
                columns={machineryColumns}
                dataSource={machineryStatus}
                rowKey="id"
                size="small"
                pagination={false}
              />
            ) : (
              <Empty description="暂无农机数据" />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Dashboard;