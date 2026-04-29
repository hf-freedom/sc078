import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Tag, Space, Modal, Form, Input, Select, message, Spin, Empty, Drawer, Descriptions, Popconfirm, Statistic, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, ReloadOutlined, CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, UserOutlined } from '@ant-design/icons';
import { farmerApi } from '../api';

const { Option } = Select;

const certificationStatus = {
  PENDING: { color: 'orange', name: '待认证', icon: <ClockCircleOutlined /> },
  VERIFIED: { color: 'success', name: '已认证', icon: <CheckCircleOutlined /> },
  REJECTED: { color: 'error', name: '认证失败', icon: <CloseCircleOutlined /> },
};

const subsidyEligibility = {
  ELIGIBLE: { color: 'success', name: '符合' },
  NOT_ELIGIBLE: { color: 'default', name: '不符合' },
  PENDING: { color: 'orange', name: '待审核' },
};

function Farmers() {
  const [loading, setLoading] = useState(false);
  const [farmers, setFarmers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [form] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await farmerApi.getAll();
      setFarmers(res.data || []);
    } catch (error) {
      message.error('加载农户数据失败：' + (error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = () => {
    setEditItem(null);
    form.resetFields();
    form.setFieldsValue({
      certificationStatus: 'PENDING',
      subsidyEligibility: 'NOT_ELIGIBLE',
      accountBalance: 0,
    });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditItem(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await farmerApi.delete(id);
      message.success('删除成功');
      loadData();
    } catch (error) {
      message.error('删除失败：' + (error.message || '未知错误'));
    }
  };

  const handleViewDetail = (record) => {
    setDetailItem(record);
    setDrawerVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (editItem) {
        await farmerApi.update(editItem.id, values);
        message.success('更新成功');
      } else {
        await farmerApi.create(values);
        message.success('添加成功');
      }
      
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const handleUpdateCertification = async (id, status) => {
    try {
      await farmerApi.updateCertification(id, status);
      message.success('认证状态更新成功');
      loadData();
    } catch (error) {
      message.error('更新失败：' + (error.message || '未知错误'));
    }
  };

  const handleUpdateSubsidyEligibility = async (id, eligibility) => {
    try {
      await farmerApi.updateSubsidyEligibility(id, eligibility);
      message.success('补贴资格更新成功');
      loadData();
    } catch (error) {
      message.error('更新失败：' + (error.message || '未知错误'));
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
    },
    {
      title: '身份证号',
      dataIndex: 'idCard',
      key: 'idCard',
      width: 180,
    },
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address',
      width: 200,
    },
    {
      title: '认证状态',
      dataIndex: 'certificationStatus',
      key: 'certificationStatus',
      render: (status) => {
        const info = certificationStatus[status] || { color: 'default', name: status };
        return (
          <Tag color={info.color}>
            {info.icon} {info.name}
          </Tag>
        );
      },
      width: 100,
    },
    {
      title: '补贴资格',
      dataIndex: 'subsidyEligibility',
      key: 'subsidyEligibility',
      render: (eligibility) => {
        const info = subsidyEligibility[eligibility] || { color: 'default', name: eligibility };
        return <Tag color={info.color}>{info.name}</Tag>;
      },
      width: 100,
    },
    {
      title: '账户余额(元)',
      dataIndex: 'accountBalance',
      key: 'accountBalance',
      render: (val) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>¥{val || 0}</span>,
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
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
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          {record.certificationStatus === 'PENDING' && (
            <Button
              type="link"
              size="small"
              style={{ color: '#52c41a' }}
              onClick={() => handleUpdateCertification(record.id, 'VERIFIED')}
            >
              认证通过
            </Button>
          )}
          {record.subsidyEligibility === 'NOT_ELIGIBLE' && (
            <Button
              type="link"
              size="small"
              style={{ color: '#1890ff' }}
              onClick={() => handleUpdateSubsidyEligibility(record.id, 'ELIGIBLE')}
            >
              设为符合补贴
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const stats = {
    total: farmers.length,
    certified: farmers.filter(f => f.certificationStatus === 'VERIFIED').length,
    subsidyEligible: farmers.filter(f => f.subsidyEligibility === 'ELIGIBLE').length,
    totalBalance: farmers.reduce((sum, f) => sum + (f.accountBalance || 0), 0),
  };

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="农户总数"
              value={stats.total}
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="已认证农户"
              value={stats.certified}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="符合补贴资格"
              value={stats.subsidyEligible}
              prefix={<Tag color="success">补贴</Tag>}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="账户总余额"
              value={stats.totalBalance}
              prefix="¥"
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="农户列表"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              添加农户
            </Button>
          </Space>
        }
      >
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : farmers.length > 0 ? (
          <Table
            columns={columns}
            dataSource={farmers}
            rowKey="id"
            scroll={{ x: 1200 }}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        ) : (
          <Empty description="暂无农户数据" />
        )}
      </Card>

      <Modal
        title={editItem ? '编辑农户' : '添加农户'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          className="modal-form"
        >
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>

          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
            ]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item
            name="idCard"
            label="身份证号"
            rules={[
              { required: true, message: '请输入身份证号' },
              { pattern: /^\d{17}[\dXx]$/, message: '请输入正确的身份证号' }
            ]}
          >
            <Input placeholder="请输入身份证号" />
          </Form.Item>

          <Form.Item
            name="address"
            label="地址"
            rules={[{ required: true, message: '请输入地址' }]}
          >
            <Input placeholder="请输入详细地址" />
          </Form.Item>

          <Form.Item
            name="certificationStatus"
            label="认证状态"
          >
            <Select>
              <Option value="PENDING">待认证</Option>
              <Option value="VERIFIED">已认证</Option>
              <Option value="REJECTED">认证失败</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="subsidyEligibility"
            label="补贴资格"
          >
            <Select>
              <Option value="ELIGIBLE">符合</Option>
              <Option value="NOT_ELIGIBLE">不符合</Option>
              <Option value="PENDING">待审核</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="accountBalance"
            label="账户余额(元)"
          >
            <Input type="number" placeholder="请输入账户余额" />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="农户详情"
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={500}
      >
        {detailItem && (
          <div className="drawer-content">
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="ID">{detailItem.id}</Descriptions.Item>
              <Descriptions.Item label="姓名">{detailItem.name}</Descriptions.Item>
              <Descriptions.Item label="手机号">{detailItem.phone}</Descriptions.Item>
              <Descriptions.Item label="身份证号">{detailItem.idCard}</Descriptions.Item>
              <Descriptions.Item label="地址">{detailItem.address}</Descriptions.Item>
              <Descriptions.Item label="认证状态">
                {(() => {
                  const info = certificationStatus[detailItem.certificationStatus];
                  return info ? (
                    <Tag color={info.color}>
                      {info.icon} {info.name}
                    </Tag>
                  ) : detailItem.certificationStatus;
                })()}
              </Descriptions.Item>
              <Descriptions.Item label="补贴资格">
                {(() => {
                  const info = subsidyEligibility[detailItem.subsidyEligibility];
                  return info ? <Tag color={info.color}>{info.name}</Tag> : detailItem.subsidyEligibility;
                })()}
              </Descriptions.Item>
              <Descriptions.Item label="账户余额">
                <span style={{ color: '#52c41a', fontWeight: 'bold', fontSize: 18 }}>
                  ¥{detailItem.accountBalance || 0}
                </span>
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default Farmers;