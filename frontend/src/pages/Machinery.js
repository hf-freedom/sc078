import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Tag, Space, Modal, Form, Input, Select, message, Spin, Empty, Drawer, Descriptions, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons';
import { machineryApi } from '../api';

const { Option } = Select;

const statusColors = {
  AVAILABLE: 'success',
  IN_OPERATION: 'processing',
  MAINTENANCE: 'warning',
  IN_REPAIR: 'warning',
  BROKEN: 'error',
  NEEDS_MAINTENANCE: 'orange',
};

const statusNames = {
  AVAILABLE: '可用',
  IN_OPERATION: '作业中',
  MAINTENANCE: '保养中',
  IN_REPAIR: '维修中',
  BROKEN: '故障',
  NEEDS_MAINTENANCE: '需保养',
};

const machineryTypes = ['拖拉机', '收割机', '播种机', '灌溉设备'];

function Machinery() {
  const [loading, setLoading] = useState(false);
  const [machineries, setMachineries] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [form] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await machineryApi.getAll();
      setMachineries(res.data || []);
    } catch (error) {
      message.error('加载农机数据失败：' + (error.message || '未知错误'));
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
      currentHours: 0,
      currentMileage: 0,
      fuelConsumption: 8.5,
      maintenanceThreshold: 500,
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
      await machineryApi.delete(id);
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
        await machineryApi.update(editItem.id, values);
        message.success('更新成功');
      } else {
        await machineryApi.create(values);
        message.success('添加成功');
      }
      
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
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
      title: '农机名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
    },
    {
      title: '作业能力',
      dataIndex: 'capacity',
      key: 'capacity',
      render: (val, record) => `${val || 0} ${record.unit || ''}`,
      width: 120,
    },
    {
      title: '当前工时',
      dataIndex: 'currentHours',
      key: 'currentHours',
      render: (val) => `${val || 0} 小时`,
      width: 120,
    },
    {
      title: '当前里程',
      dataIndex: 'currentMileage',
      key: 'currentMileage',
      render: (val) => `${val || 0} 公里`,
      width: 120,
    },
    {
      title: '油耗(L/小时)',
      dataIndex: 'fuelConsumption',
      key: 'fuelConsumption',
      width: 120,
    },
    {
      title: '保养阈值(小时)',
      dataIndex: 'maintenanceThreshold',
      key: 'maintenanceThreshold',
      width: 130,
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
      width: 100,
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
      width: 120,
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
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            disabled={record.status === 'IN_OPERATION'}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除该农机吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={record.status !== 'AVAILABLE' && record.status !== 'NEEDS_MAINTENANCE'}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="农机列表"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              添加农机
            </Button>
          </Space>
        }
      >
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : machineries.length > 0 ? (
          <Table
            columns={columns}
            dataSource={machineries}
            rowKey="id"
            scroll={{ x: 1400 }}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        ) : (
          <Empty description="暂无农机数据" />
        )}
      </Card>

      <Modal
        title={editItem ? '编辑农机' : '添加农机'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          className="modal-form"
        >
          <Form.Item
            name="name"
            label="农机名称"
            rules={[{ required: true, message: '请输入农机名称' }]}
          >
            <Input placeholder="例如：东方红拖拉机-1" />
          </Form.Item>
          
          <Form.Item
            name="type"
            label="农机类型"
            rules={[{ required: true, message: '请选择农机类型' }]}
          >
            <Select placeholder="请选择农机类型">
              {machineryTypes.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="capacity"
            label="作业能力"
            rules={[{ required: true, message: '请输入作业能力' }]}
          >
            <Input type="number" placeholder="例如：50" />
          </Form.Item>

          <Form.Item
            name="unit"
            label="单位"
            rules={[{ required: true, message: '请输入单位' }]}
          >
            <Input placeholder="例如：马力、行、立方米/小时" />
          </Form.Item>

          <Form.Item
            name="currentHours"
            label="当前工时(小时)"
          >
            <Input type="number" placeholder="例如：100" />
          </Form.Item>

          <Form.Item
            name="currentMileage"
            label="当前里程(公里)"
          >
            <Input type="number" placeholder="例如：500" />
          </Form.Item>

          <Form.Item
            name="fuelConsumption"
            label="油耗(升/小时)"
            rules={[{ required: true, message: '请输入油耗' }]}
          >
            <Input type="number" step="0.1" placeholder="例如：8.5" />
          </Form.Item>

          <Form.Item
            name="maintenanceThreshold"
            label="保养阈值(小时)"
            rules={[{ required: true, message: '请输入保养阈值' }]}
          >
            <Input type="number" placeholder="例如：500" />
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
          >
            <Select>
              <Option value="AVAILABLE">可用</Option>
              <Option value="IN_OPERATION">作业中</Option>
              <Option value="MAINTENANCE">保养中</Option>
              <Option value="IN_REPAIR">维修中</Option>
              <Option value="BROKEN">故障</Option>
              <Option value="NEEDS_MAINTENANCE">需保养</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="location"
            label="位置"
          >
            <Input placeholder="例如：总部停车场" />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="农机详情"
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={500}
      >
        {detailItem && (
          <div className="drawer-content">
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="ID">{detailItem.id}</Descriptions.Item>
              <Descriptions.Item label="农机名称">{detailItem.name}</Descriptions.Item>
              <Descriptions.Item label="类型">{detailItem.type}</Descriptions.Item>
              <Descriptions.Item label="作业能力">
                {detailItem.capacity} {detailItem.unit}
              </Descriptions.Item>
              <Descriptions.Item label="当前工时">
                {detailItem.currentHours} 小时
              </Descriptions.Item>
              <Descriptions.Item label="当前里程">
                {detailItem.currentMileage} 公里
              </Descriptions.Item>
              <Descriptions.Item label="油耗">
                {detailItem.fuelConsumption} 升/小时
              </Descriptions.Item>
              <Descriptions.Item label="保养阈值">
                {detailItem.maintenanceThreshold} 小时
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusColors[detailItem.status]}>
                  {statusNames[detailItem.status]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="位置">{detailItem.location}</Descriptions.Item>
              {detailItem.lastMaintenanceTime && (
                <Descriptions.Item label="上次保养时间">
                  {detailItem.lastMaintenanceTime}
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default Machinery;