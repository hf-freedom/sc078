import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Tag, Space, Modal, Form, Input, InputNumber, message, Spin, Empty, Drawer, Descriptions, Popconfirm, Statistic, Row, Col } from 'antd';
import { ReloadOutlined, ToolOutlined, CheckCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { maintenanceApi } from '../api';
import dayjs from 'dayjs';

const { TextArea } = Input;

const maintenanceStatus = {
  PENDING: { color: 'orange', name: '待处理' },
  IN_PROGRESS: { color: 'processing', name: '进行中' },
  COMPLETED: { color: 'success', name: '已完成' },
};

const maintenanceTypes = {
  REGULAR: '常规保养',
  EMERGENCY: '紧急保养',
};

function Maintenance() {
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [startModalVisible, setStartModalVisible] = useState(false);
  const [completeModalVisible, setCompleteModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [startForm] = Form.useForm();
  const [completeForm] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await maintenanceApi.getAll();
      setTasks(res.data || []);
    } catch (error) {
      message.error('加载保养数据失败：' + (error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleViewDetail = (record) => {
    setSelectedItem(record);
    setDrawerVisible(true);
  };

  const handleStart = (record) => {
    setSelectedItem(record);
    startForm.resetFields();
    setStartModalVisible(true);
  };

  const handleComplete = (record) => {
    setSelectedItem(record);
    completeForm.resetFields();
    setCompleteModalVisible(true);
  };

  const handleSubmitStart = async () => {
    try {
      const values = await startForm.validateFields();
      await maintenanceApi.start(selectedItem.id, values.technician);
      message.success('保养已开始');
      setStartModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const handleSubmitComplete = async () => {
    try {
      const values = await completeForm.validateFields();
      await maintenanceApi.complete(selectedItem.id, values.cost, values.notes);
      message.success('保养已完成');
      setCompleteModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'PENDING').length,
    inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    completed: tasks.filter(t => t.status === 'COMPLETED').length,
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '农机',
      dataIndex: 'machineryName',
      key: 'machineryName',
      width: 140,
    },
    {
      title: '保养类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (val) => maintenanceTypes[val] || val,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      ellipsis: true,
    },
    {
      title: '当前工时',
      dataIndex: 'currentHours',
      key: 'currentHours',
      width: 100,
      render: (val) => `${val || 0} 小时`,
    },
    {
      title: '保养阈值',
      dataIndex: 'threshold',
      key: 'threshold',
      width: 100,
      render: (val) => `${val || 0} 小时`,
    },
    {
      title: '技术人员',
      dataIndex: 'technician',
      key: 'technician',
      width: 100,
      render: (val) => val || '-',
    },
    {
      title: '费用(元)',
      dataIndex: 'cost',
      key: 'cost',
      width: 100,
      render: (val) => val ? `¥${val}` : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const info = maintenanceStatus[status] || { color: 'default', name: status };
        return <Tag color={info.color}>{info.name}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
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
            <Button
              type="link"
              size="small"
              icon={<ToolOutlined />}
              onClick={() => handleStart(record)}
            >
              开始保养
            </Button>
          )}
          {record.status === 'IN_PROGRESS' && (
            <Button
              type="link"
              size="small"
              icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              style={{ color: '#52c41a' }}
              onClick={() => handleComplete(record)}
            >
              完成
            </Button>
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
              title="保养任务总数"
              value={stats.total}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="待处理"
              value={stats.pending}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="进行中"
              value={stats.inProgress}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="已完成"
              value={stats.completed}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="保养任务列表"
        extra={
          <Button icon={<ReloadOutlined />} onClick={loadData}>
            刷新
          </Button>
        }
      >
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : tasks.length > 0 ? (
          <Table
            columns={columns}
            dataSource={tasks}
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
          <Empty description="暂无保养任务" />
        )}
      </Card>

      <Modal
        title="开始保养"
        open={startModalVisible}
        onOk={handleSubmitStart}
        onCancel={() => setStartModalVisible(false)}
        width={400}
      >
        <Form
          form={startForm}
          layout="vertical"
          className="modal-form"
        >
          <Form.Item
            name="technician"
            label="技术人员"
            rules={[{ required: true, message: '请输入技术人员姓名' }]}
          >
            <Input placeholder="请输入技术人员姓名" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="完成保养"
        open={completeModalVisible}
        onOk={handleSubmitComplete}
        onCancel={() => setCompleteModalVisible(false)}
        width={500}
      >
        <Form
          form={completeForm}
          layout="vertical"
          className="modal-form"
        >
          <Form.Item
            name="cost"
            label="保养费用(元)"
            rules={[
              { required: true, message: '请输入保养费用' },
              { type: 'number', min: 0, message: '费用不能为负数' }
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              step={10}
              placeholder="请输入保养费用"
            />
          </Form.Item>

          <Form.Item
            name="notes"
            label="保养备注"
          >
            <TextArea
              rows={3}
              placeholder="请输入保养备注信息"
            />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="保养任务详情"
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={500}
      >
        {selectedItem && (
          <div className="drawer-content">
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="任务ID">{selectedItem.id}</Descriptions.Item>
              <Descriptions.Item label="农机">{selectedItem.machineryName}</Descriptions.Item>
              <Descriptions.Item label="保养类型">
                {maintenanceTypes[selectedItem.type] || selectedItem.type}
              </Descriptions.Item>
              <Descriptions.Item label="描述">{selectedItem.description}</Descriptions.Item>
              <Descriptions.Item label="当前工时">{selectedItem.currentHours} 小时</Descriptions.Item>
              <Descriptions.Item label="保养阈值">{selectedItem.threshold} 小时</Descriptions.Item>
              <Descriptions.Item label="技术人员">{selectedItem.technician || '-'}</Descriptions.Item>
              <Descriptions.Item label="保养费用">
                {selectedItem.cost ? `¥${selectedItem.cost}` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                {(() => {
                  const info = maintenanceStatus[selectedItem.status];
                  return info ? <Tag color={info.color}>{info.name}</Tag> : selectedItem.status;
                })()}
              </Descriptions.Item>
              {selectedItem.notes && (
                <Descriptions.Item label="备注">{selectedItem.notes}</Descriptions.Item>
              )}
              <Descriptions.Item label="创建时间">
                {selectedItem.createdAt ? dayjs(selectedItem.createdAt).format('YYYY-MM-DD HH:mm:ss') : '-'}
              </Descriptions.Item>
              {selectedItem.scheduledTime && (
                <Descriptions.Item label="计划时间">
                  {dayjs(selectedItem.scheduledTime).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
              {selectedItem.completedAt && (
                <Descriptions.Item label="完成时间">
                  {dayjs(selectedItem.completedAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default Maintenance;