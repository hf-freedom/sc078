import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Tag, Space, Modal, message, Spin, Empty, Drawer, Descriptions, Popconfirm, Statistic, Row, Col, Badge, Select } from 'antd';
import { ReloadOutlined, CheckCircleOutlined, CloseCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { subsidyApi } from '../api';
import dayjs from 'dayjs';

const { Option } = Select;

const subsidyStatus = {
  PENDING: { color: 'orange', name: '待审核' },
  APPROVED: { color: 'success', name: '已通过' },
  REJECTED: { color: 'error', name: '已拒绝' },
};

const subsidyTypes = {
  '耕地补贴': '耕地',
  '播种补贴': '播种',
  '收割补贴': '收割',
  '灌溉补贴': '灌溉',
  '施肥补贴': '施肥',
  '植保补贴': '植保',
  '农机作业补贴': '其他',
};

function Subsidies() {
  const [loading, setLoading] = useState(false);
  const [subsidies, setSubsidies] = useState([]);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);

  const loadData = async (status = null) => {
    setLoading(true);
    try {
      let res;
      if (status) {
        res = await subsidyApi.getByStatus(status);
      } else {
        res = await subsidyApi.getAll();
      }
      setSubsidies(res.data || []);
    } catch (error) {
      message.error('加载补贴数据失败：' + (error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    loadData(value);
  };

  const handleViewDetail = (record) => {
    setSelectedItem(record);
    setDrawerVisible(true);
  };

  const handleApprove = async (id) => {
    try {
      await subsidyApi.review(id, true, '审核通过，符合补贴条件');
      message.success('补贴审核通过');
      loadData(statusFilter);
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const handleReject = async (id) => {
    try {
      await subsidyApi.review(id, false, '审核不通过，不符合补贴条件');
      message.success('补贴审核不通过');
      loadData(statusFilter);
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const stats = {
    total: subsidies.length,
    pending: subsidies.filter(s => s.status === 'PENDING').length,
    approved: subsidies.filter(s => s.status === 'APPROVED').length,
    totalAmount: subsidies.filter(s => s.status === 'APPROVED').reduce((sum, s) => sum + (s.approvedAmount || 0), 0),
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '关联订单',
      dataIndex: 'orderId',
      key: 'orderId',
      width: 80,
    },
    {
      title: '农户',
      dataIndex: 'farmerName',
      key: 'farmerName',
      width: 100,
    },
    {
      title: '作物类型',
      dataIndex: 'cropType',
      key: 'cropType',
      width: 100,
    },
    {
      title: '作业面积(亩)',
      dataIndex: 'operationArea',
      key: 'operationArea',
      width: 120,
      render: (val) => val || '-',
    },
    {
      title: '补贴类型',
      dataIndex: 'subsidyType',
      key: 'subsidyType',
      width: 120,
      render: (val) => val || '农机作业补贴',
    },
    {
      title: '补贴比例',
      dataIndex: 'subsidyRate',
      key: 'subsidyRate',
      width: 100,
      render: (val) => val ? `${(val * 100).toFixed(0)}%` : '-',
    },
    {
      title: '申请金额(元)',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 120,
      render: (val) => <span style={{ fontWeight: 'bold' }}>¥{val || 0}</span>,
    },
    {
      title: '审批金额(元)',
      dataIndex: 'approvedAmount',
      key: 'approvedAmount',
      width: 120,
      render: (val, record) => {
        if (record.status === 'APPROVED') {
          return <span style={{ color: '#52c41a', fontWeight: 'bold' }}>¥{val || 0}</span>;
        }
        if (record.status === 'REJECTED') {
          return <span style={{ color: '#ff4d4f', textDecoration: 'line-through' }}>¥0</span>;
        }
        return <Tag color="orange">待审批</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const info = subsidyStatus[status] || { color: 'default', name: status };
        return <Tag color={info.color}>{info.name}</Tag>;
      },
    },
    {
      title: '申请时间',
      dataIndex: 'appliedAt',
      key: 'appliedAt',
      width: 160,
      render: (val) => val ? dayjs(val).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 'PENDING' && (
            <>
              <Popconfirm
                title="确定要通过该补贴申请吗？"
                onConfirm={() => handleApprove(record.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="link"
                  size="small"
                  icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  style={{ color: '#52c41a' }}
                >
                  通过
                </Button>
              </Popconfirm>
              <Popconfirm
                title="确定要拒绝该补贴申请吗？"
                onConfirm={() => handleReject(record.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={<CloseCircleOutlined />}
                >
                  拒绝
                </Button>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="补贴申请总数"
              value={stats.total}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="待审核"
              value={stats.pending}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="已通过"
              value={stats.approved}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="已发放补贴总额"
              value={stats.totalAmount}
              prefix="¥"
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="补贴申请列表"
        extra={
          <Space>
            <Select
              style={{ width: 150 }}
              placeholder="状态筛选"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              allowClear
            >
              <Option value="PENDING">待审核</Option>
              <Option value="APPROVED">已通过</Option>
              <Option value="REJECTED">已拒绝</Option>
            </Select>
            <Button icon={<ReloadOutlined />} onClick={() => loadData(statusFilter)}>
              刷新
            </Button>
          </Space>
        }
      >
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : subsidies.length > 0 ? (
          <Table
            columns={columns}
            dataSource={subsidies}
            rowKey="id"
            scroll={{ x: 1300 }}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
              pageSize: 10,
            }}
          />
        ) : (
          <Empty description="暂无补贴申请数据" />
        )}
      </Card>

      <Drawer
        title="补贴申请详情"
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={500}
      >
        {selectedItem && (
          <div className="drawer-content">
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="申请ID">{selectedItem.id}</Descriptions.Item>
              <Descriptions.Item label="关联订单号">{selectedItem.orderId}</Descriptions.Item>
              <Descriptions.Item label="农户">{selectedItem.farmerName}</Descriptions.Item>
              <Descriptions.Item label="作物类型">{selectedItem.cropType}</Descriptions.Item>
              <Descriptions.Item label="地块面积">{selectedItem.plotArea} 亩</Descriptions.Item>
              <Descriptions.Item label="作业面积">{selectedItem.operationArea} 亩</Descriptions.Item>
              <Descriptions.Item label="补贴类型">{selectedItem.subsidyType || '农机作业补贴'}</Descriptions.Item>
              <Descriptions.Item label="补贴比例">
                {selectedItem.subsidyRate ? `${(selectedItem.subsidyRate * 100).toFixed(0)}%` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="每亩最高补贴">
                ¥{selectedItem.maxSubsidyPerMu || 0}
              </Descriptions.Item>
              <Descriptions.Item label="申请金额">
                <span style={{ fontSize: 16, fontWeight: 'bold' }}>¥{selectedItem.totalAmount || 0}</span>
              </Descriptions.Item>
              <Descriptions.Item label="审批金额">
                {selectedItem.status === 'APPROVED' ? (
                  <span style={{ color: '#52c41a', fontSize: 16, fontWeight: 'bold' }}>¥{selectedItem.approvedAmount || 0}</span>
                ) : selectedItem.status === 'REJECTED' ? (
                  <span style={{ color: '#ff4d4f', textDecoration: 'line-through' }}>¥0</span>
                ) : (
                  <Tag color="orange">待审批</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                {(() => {
                  const info = subsidyStatus[selectedItem.status];
                  return info ? <Tag color={info.color}>{info.name}</Tag> : selectedItem.status;
                })()}
              </Descriptions.Item>
              {selectedItem.reviewComments && (
                <Descriptions.Item label="审批意见">{selectedItem.reviewComments}</Descriptions.Item>
              )}
              <Descriptions.Item label="申请时间">
                {selectedItem.appliedAt ? dayjs(selectedItem.appliedAt).format('YYYY-MM-DD HH:mm:ss') : '-'}
              </Descriptions.Item>
              {selectedItem.reviewedAt && (
                <Descriptions.Item label="审核时间">
                  {dayjs(selectedItem.reviewedAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
              {selectedItem.disbursedAt && (
                <Descriptions.Item label="发放时间">
                  {dayjs(selectedItem.disbursedAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default Subsidies;