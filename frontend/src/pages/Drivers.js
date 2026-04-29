import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Tag, Space, Modal, Form, Input, Select, message, Spin, Empty, Drawer, Descriptions, Statistic, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, ReloadOutlined, CheckCircleOutlined, ClockCircleOutlined, UserOutlined, CarOutlined } from '@ant-design/icons';
import { driverApi } from '../api';

const { Option } = Select;

const driverStatus = {
  AVAILABLE: { color: 'success', name: '空闲', icon: <CheckCircleOutlined /> },
  ON_LEAVE: { color: 'orange', name: '休假', icon: <ClockCircleOutlined /> },
  ASSIGNED: { color: 'processing', name: '已分配' },
};

const licenseTypes = [
  '大型拖拉机驾驶证',
  '联合收割机驾驶证',
  '农业机械操作证',
  '播种机操作证',
  '灌溉设备操作证',
  '通用农机操作证',
];

const machineryTypes = ['拖拉机', '收割机', '播种机', '灌溉设备'];

function Drivers() {
  const [loading, setLoading] = useState(false);
  const [drivers, setDrivers] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [form] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await driverApi.getAll();
      setDrivers(res.data || []);
    } catch (error) {
      message.error('加载驾驶员数据失败：' + (error.message || '未知错误'));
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
      status: 'AVAILABLE',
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
      await driverApi.delete(id);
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
        await driverApi.update(editItem.id, values);
        message.success('更新成功');
      } else {
        await driverApi.create(values);
        message.success('添加成功');
      }
      
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await driverApi.updateStatus(id, status);
      message.success('状态更新成功');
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
      title: '驾照类型',
      dataIndex: 'licenseType',
      key: 'licenseType',
      width: 150,
    },
    {
      title: '可操作农机类型',
      dataIndex: 'assignedMachineryType',
      key: 'assignedMachineryType',
      render: (val) => (
        <Space wrap>
          {val?.split(',').map((type, idx) => (
            <Tag key={idx} color="blue">{type}</Tag>
          ))}
        </Space>
      ),
      width: 200,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const info = driverStatus[status] || { color: 'default', name: status };
        return (
          <Tag color={info.color}>
            {info.icon} {info.name}
          </Tag>
        );
      },
      width: 100,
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
          {record.status === 'ON_LEAVE' && (
            <Button
              type="link"
              size="small"
              style={{ color: '#52c41a' }}
              onClick={() => handleUpdateStatus(record.id, 'AVAILABLE')}
            >
              恢复空闲
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const stats = {
    total: drivers.length,
    available: drivers.filter(d => d.status === 'AVAILABLE').length,
    onLeave: drivers.filter(d => d.status === 'ON_LEAVE').length,
    assigned: drivers.filter(d => d.status === 'ASSIGNED').length,
  };

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="驾驶员总数"
              value={stats.total}
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="空闲驾驶员"
              value={stats.available}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="休假中"
              value={stats.onLeave}
              prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="已分配"
              value={stats.assigned}
              prefix={<CarOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="驾驶员列表"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              添加驾驶员
            </Button>
          </Space>
        }
      >
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : drivers.length > 0 ? (
          <Table
            columns={columns}
            dataSource={drivers}
            rowKey="id"
            scroll={{ x: 1000 }}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        ) : (
          <Empty description="暂无驾驶员数据" />
        )}
      </Card>

      <Modal
        title={editItem ? '编辑驾驶员' : '添加驾驶员'}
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
            name="licenseType"
            label="驾照类型"
            rules={[{ required: true, message: '请选择驾照类型' }]}
          >
            <Select placeholder="请选择驾照类型">
              {licenseTypes.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="assignedMachineryType"
            label="可操作农机类型"
            rules={[{ required: true, message: '请选择可操作的农机类型' }]}
            help="多个类型用英文逗号分隔，例如：拖拉机,收割机"
          >
            <Select
              mode="tags"
              placeholder="请选择或输入农机类型"
              tokenSeparators={[',']}
              style={{ width: '100%' }}
            >
              {machineryTypes.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
          >
            <Select>
              <Option value="AVAILABLE">空闲</Option>
              <Option value="ON_LEAVE">休假</Option>
              <Option value="ASSIGNED">已分配</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="驾驶员详情"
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
              <Descriptions.Item label="驾照类型">{detailItem.licenseType}</Descriptions.Item>
              <Descriptions.Item label="可操作农机类型">
                <Space wrap>
                  {detailItem.assignedMachineryType?.split(',').map((type, idx) => (
                    <Tag key={idx} color="blue">{type}</Tag>
                  ))}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                {(() => {
                  const info = driverStatus[detailItem.status];
                  return info ? (
                    <Tag color={info.color}>
                      {info.icon} {info.name}
                    </Tag>
                  ) : detailItem.status;
                })()}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default Drivers;
