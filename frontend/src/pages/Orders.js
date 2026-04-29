import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Tag, Space, Modal, Form, Input, Select, DatePicker, InputNumber, message, Spin, Empty, Drawer, Descriptions, Popconfirm, Statistic, Row, Col, Badge, Divider, Typography } from 'antd';
import { PlusOutlined, EditOutlined, EyeOutlined, ReloadOutlined, PlayCircleOutlined, CheckCircleOutlined, StopOutlined, WarningOutlined } from '@ant-design/icons';
import { orderApi, farmerApi, machineryApi } from '../api';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;

const orderStatus = {
  PENDING: { color: 'default', name: '待调度', dot: true },
  DISPATCHED: { color: 'processing', name: '已调度', dot: true },
  IN_OPERATION: { color: 'processing', name: '作业中', dot: true },
  COMPLETED: { color: 'success', name: '已完成', dot: true },
  SETTLED: { color: 'success', name: '已结算', dot: true },
  CANCELLED: { color: 'default', name: '已取消', dot: false },
  FAILED: { color: 'error', name: '故障', dot: true },
  RE_DISPATCHED: { color: 'processing', name: '重新调度', dot: true },
};

const operationTypes = ['耕地', '播种', '收割', '灌溉', '施肥', '植保'];
const cropTypes = ['小麦', '玉米', '水稻', '大豆', '棉花', '油菜', '花生', '土豆'];
const failureTypes = ['发动机故障', '液压系统故障', '电气故障', '轮胎故障', '其他故障'];

function Orders() {
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [machineries, setMachineries] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [failureModalVisible, setFailureModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [form] = Form.useForm();
  const [failureForm] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersRes, farmersRes, machineryRes] = await Promise.all([
        orderApi.getAll(),
        farmerApi.getAll(),
        machineryApi.getAll(),
      ]);
      setOrders(ordersRes.data || []);
      setFarmers(farmersRes.data || []);
      setMachineries(machineryRes.data || []);
    } catch (error) {
      message.error('加载数据失败：' + (error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = () => {
    form.resetFields();
    form.setFieldsValue({
      scheduledTime: dayjs().add(1, 'day'),
    });
    setModalVisible(true);
  };

  const handleViewDetail = (record) => {
    setSelectedOrder(record);
    setDrawerVisible(true);
  };

  const handleStartOperation = async (id) => {
    try {
      await orderApi.startOperation(id);
      message.success('开始作业成功');
      loadData();
    } catch (error) {
      message.error('开始作业失败：' + (error.message || '未知错误'));
    }
  };

  const handleCompleteOperation = async (id) => {
    try {
      await orderApi.completeOperation(id);
      message.success('完成作业成功');
      loadData();
    } catch (error) {
      message.error('完成作业失败：' + (error.message || '未知错误'));
    }
  };

  const handleCancelOrder = async (id) => {
    try {
      await orderApi.cancel(id);
      message.success('取消订单成功');
      loadData();
    } catch (error) {
      message.error('取消订单失败：' + (error.message || '未知错误'));
    }
  };

  const handleReportFailure = (record) => {
    setSelectedOrder(record);
    failureForm.resetFields();
    setFailureModalVisible(true);
  };

  const handleSubmitFailure = async () => {
    try {
      const values = await failureForm.validateFields();
      await orderApi.reportFailure(selectedOrder.id, values.description, values.failureType);
      message.success('故障报告已提交');
      setFailureModalVisible(false);
      loadData();
    } catch (error) {
      message.error('提交失败：' + (error.message || '未知错误'));
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const formattedValues = {
        ...values,
        scheduledTime: values.scheduledTime ? values.scheduledTime.format('YYYY-MM-DDTHH:mm:ss') : null,
      };
      await orderApi.create(formattedValues);
      message.success('订单创建成功');
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('创建订单失败：' + (error.response?.data || error.message || '未知错误'));
    }
  };

  const stats = {
    total: orders.length,
    pending: orders.filter(o => ['PENDING', 'DISPATCHED'].includes(o.status)).length,
    inOperation: orders.filter(o => ['IN_OPERATION', 'RE_DISPATCHED'].includes(o.status)).length,
    completed: orders.filter(o => ['COMPLETED', 'SETTLED'].includes(o.status)).length,
  };

  const columns = [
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
      width: 100,
    },
    {
      title: '农机',
      dataIndex: 'machineryName',
      key: 'machineryName',
      width: 140,
    },
    {
      title: '驾驶员',
      dataIndex: 'driverName',
      key: 'driverName',
      width: 100,
    },
    {
      title: '作业类型',
      dataIndex: 'operationType',
      key: 'operationType',
      width: 100,
    },
    {
      title: '作物类型',
      dataIndex: 'cropType',
      key: 'cropType',
      width: 100,
    },
    {
      title: '面积(亩)',
      dataIndex: 'plotArea',
      key: 'plotArea',
      width: 90,
    },
    {
      title: '工时(小时)',
      dataIndex: 'operationHours',
      key: 'operationHours',
      width: 100,
      render: (val) => val || '-',
    },
    {
      title: '总费用(元)',
      dataIndex: 'totalCost',
      key: 'totalCost',
      width: 110,
      render: (val, record) => (
        <div>
          <span style={{ color: '#ff4d4f', textDecoration: record.subsidyAmount ? 'line-through' : 'none' }}>
            ¥{val || 0}
          </span>
          {record.subsidyAmount && (
            <div style={{ color: '#52c41a', fontSize: 12 }}>
              补贴¥{record.subsidyAmount}，实付¥{record.actualCost || 0}
            </div>
          )}
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status) => {
        const info = orderStatus[status] || { color: 'default', name: status };
        return (
          <Badge
            status={info.color === 'processing' ? 'processing' : info.color === 'success' ? 'success' : info.color === 'error' ? 'error' : 'default'}
            text={info.name}
          />
        );
      },
    },
    {
      title: '补贴状态',
      dataIndex: 'subsidyStatus',
      key: 'subsidyStatus',
      width: 100,
      render: (status) => {
        if (!status || status === 'NOT_APPLIED') return <Tag color="default">未申请</Tag>;
        if (status === 'ELIGIBLE') return <Tag color="blue">符合条件</Tag>;
        if (status === 'APPLIED') return <Tag color="processing">申请中</Tag>;
        if (status === 'APPROVED') return <Tag color="success">已通过</Tag>;
        if (status === 'REJECTED') return <Tag color="error">已拒绝</Tag>;
        return <Tag>{status}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 170,
      render: (val) => val ? dayjs(val).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small" wrap>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 'DISPATCHED' && (
            <Button
              type="link"
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => handleStartOperation(record.id)}
            >
              开始作业
            </Button>
          )}
          {record.status === 'IN_OPERATION' && (
            <>
              <Button
                type="link"
                size="small"
                icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                style={{ color: '#52c41a' }}
                onClick={() => handleCompleteOperation(record.id)}
              >
                完成作业
              </Button>
              <Button
                type="link"
                size="small"
                icon={<WarningOutlined style={{ color: '#ff4d4f' }} />}
                danger
                onClick={() => handleReportFailure(record)}
              >
                报告故障
              </Button>
            </>
          )}
          {['PENDING', 'DISPATCHED'].includes(record.status) && (
            <Popconfirm
              title="确定要取消该订单吗？"
              onConfirm={() => handleCancelOrder(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="link"
                size="small"
                danger
                icon={<StopOutlined />}
              >
                取消
              </Button>
            </Popconfirm>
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
              title="订单总数"
              value={stats.total}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="待调度/已调度"
              value={stats.pending}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="作业中"
              value={stats.inOperation}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="已完成/已结算"
              value={stats.completed}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="订单列表"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              创建订单
            </Button>
          </Space>
        }
      >
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : orders.length > 0 ? (
          <Table
            columns={columns}
            dataSource={orders}
            rowKey="id"
            scroll={{ x: 1800 }}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
              pageSize: 10,
            }}
          />
        ) : (
          <Empty description="暂无订单数据" />
        )}
      </Card>

      <Modal
        title="创建订单"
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
            name="farmerId"
            label="选择农户"
            rules={[{ required: true, message: '请选择农户' }]}
          >
            <Select placeholder="请选择农户" showSearch optionFilterProp="children">
              {farmers.map(farmer => (
                <Option key={farmer.id} value={farmer.id}>
                  {farmer.name} - {farmer.phone}
                  {farmer.certificationStatus === 'VERIFIED' && <Tag color="success" style={{ marginLeft: 8 }}>已认证</Tag>}
                  {farmer.subsidyEligibility === 'ELIGIBLE' && <Tag color="blue" style={{ marginLeft: 4 }}>有补贴</Tag>}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="operationType"
            label="作业类型"
            rules={[{ required: true, message: '请选择作业类型' }]}
          >
            <Select placeholder="请选择作业类型">
              {operationTypes.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="cropType"
            label="作物类型"
            rules={[{ required: true, message: '请选择作物类型' }]}
          >
            <Select placeholder="请选择作物类型">
              {cropTypes.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="plotArea"
            label="地块面积(亩)"
            rules={[
              { required: true, message: '请输入地块面积' },
              { type: 'number', min: 0.1, message: '面积必须大于0' }
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0.1}
              step={0.1}
              placeholder="请输入地块面积"
            />
          </Form.Item>

          <Form.Item
            name="scheduledTime"
            label="预约作业时间"
            rules={[{ required: true, message: '请选择预约时间' }]}
          >
            <DatePicker
              showTime
              style={{ width: '100%' }}
              format="YYYY-MM-DD HH:mm"
              placeholder="请选择预约时间"
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="报告故障"
        open={failureModalVisible}
        onOk={handleSubmitFailure}
        onCancel={() => setFailureModalVisible(false)}
        width={500}
      >
        <Form
          form={failureForm}
          layout="vertical"
          className="modal-form"
        >
          <Form.Item
            name="failureType"
            label="故障类型"
            rules={[{ required: true, message: '请选择故障类型' }]}
          >
            <Select placeholder="请选择故障类型">
              {failureTypes.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="description"
            label="故障描述"
            rules={[{ required: true, message: '请输入故障描述' }]}
          >
            <TextArea
              rows={4}
              placeholder="请详细描述故障情况"
            />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="订单详情"
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={600}
      >
        {selectedOrder && (
          <div className="drawer-content">
            <Title level={4}>基本信息</Title>
            <Descriptions column={1} bordered size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="订单号">{selectedOrder.id}</Descriptions.Item>
              <Descriptions.Item label="农户">{selectedOrder.farmerName}</Descriptions.Item>
              <Descriptions.Item label="农机">{selectedOrder.machineryName || '待调度'}</Descriptions.Item>
              <Descriptions.Item label="驾驶员">{selectedOrder.driverName || '待调度'}</Descriptions.Item>
              <Descriptions.Item label="作业类型">{selectedOrder.operationType}</Descriptions.Item>
              <Descriptions.Item label="作物类型">{selectedOrder.cropType}</Descriptions.Item>
              <Descriptions.Item label="地块面积">{selectedOrder.plotArea} 亩</Descriptions.Item>
            </Descriptions>

            <Title level={4}>费用信息</Title>
            <Descriptions column={1} bordered size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="工时">{selectedOrder.operationHours || '-'} 小时</Descriptions.Item>
              <Descriptions.Item label="油耗">{selectedOrder.fuelUsed || '-'} 升</Descriptions.Item>
              <Descriptions.Item label="基础费用">¥{selectedOrder.baseCost || 0}</Descriptions.Item>
              <Descriptions.Item label="燃油费用">¥{selectedOrder.fuelCost || 0}</Descriptions.Item>
              <Descriptions.Item label="总费用">
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>¥{selectedOrder.totalCost || 0}</Text>
              </Descriptions.Item>
              {selectedOrder.subsidyAmount > 0 && (
                <>
                  <Descriptions.Item label="政府补贴">
                    <Tag color="success" style={{ fontSize: 14 }}>+¥{selectedOrder.subsidyAmount}</Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="实际支付">
                    <Text type="danger" style={{ fontSize: 18, fontWeight: 'bold' }}>¥{selectedOrder.actualCost || 0}</Text>
                  </Descriptions.Item>
                </>
              )}
              {selectedOrder.penaltyFee > 0 && (
                <Descriptions.Item label="违约金">
                  <Text type="danger">¥{selectedOrder.penaltyFee}</Text>
                </Descriptions.Item>
              )}
            </Descriptions>

            <Title level={4}>状态信息</Title>
            <Descriptions column={1} bordered size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="订单状态">
                {(() => {
                  const info = orderStatus[selectedOrder.status];
                  return info ? (
                    <Badge
                      status={info.color === 'processing' ? 'processing' : info.color === 'success' ? 'success' : info.color === 'error' ? 'error' : 'default'}
                      text={info.name}
                    />
                  ) : selectedOrder.status;
                })()}
              </Descriptions.Item>
              <Descriptions.Item label="补贴状态">
                {selectedOrder.subsidyStatus === 'APPROVED' ? <Tag color="success">已通过</Tag> :
                 selectedOrder.subsidyStatus === 'APPLIED' ? <Tag color="processing">申请中</Tag> :
                 selectedOrder.subsidyStatus === 'ELIGIBLE' ? <Tag color="blue">符合条件</Tag> :
                 <Tag color="default">未申请</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {selectedOrder.createdAt ? dayjs(selectedOrder.createdAt).format('YYYY-MM-DD HH:mm:ss') : '-'}
              </Descriptions.Item>
              {selectedOrder.startTime && (
                <Descriptions.Item label="开始时间">
                  {dayjs(selectedOrder.startTime).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
              {selectedOrder.endTime && (
                <Descriptions.Item label="完成时间">
                  {dayjs(selectedOrder.endTime).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
              {selectedOrder.cancelReason && (
                <Descriptions.Item label="取消原因">{selectedOrder.cancelReason}</Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default Orders;