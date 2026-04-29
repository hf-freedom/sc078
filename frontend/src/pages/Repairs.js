import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Tag, Space, Modal, Form, Input, InputNumber, message, Spin, Empty, Drawer, Descriptions, Popconfirm, Statistic, Row, Col, Select } from 'antd';
import { ReloadOutlined, ToolOutlined, CheckCircleOutlined, EyeOutlined, UserOutlined } from '@ant-design/icons';
import { repairApi } from '../api';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const repairStatus = {
  REPORTED: { color: 'orange', name: '已报告' },
  ASSIGNED: { color: 'processing', name: '已派单' },
  IN_REPAIR: { color: 'processing', name: '维修中' },
  COMPLETED: { color: 'success', name: '已完成' },
};

const failureTypes = {
  '发动机故障': '发动机',
  '液压系统故障': '液压系统',
  '电气故障': '电气',
  '轮胎故障': '轮胎',
  '其他故障': '其他',
};

function Repairs() {
  const [loading, setLoading] = useState(false);
  const [repairs, setRepairs] = useState([]);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [completeModalVisible, setCompleteModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [assignForm] = Form.useForm();
  const [completeForm] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await repairApi.getAll();
      setRepairs(res.data || []);
    } catch (error) {
      message.error('加载维修数据失败：' + (error.message || '未知错误'));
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

  const handleAssign = (record) => {
    setSelectedItem(record);
    assignForm.resetFields();
    setAssignModalVisible(true);
  };

  const handleStartRepair = async (id) => {
    try {
      await repairApi.start(id);
      message.success('开始维修');
      loadData();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const handleComplete = (record) => {
    setSelectedItem(record);
    completeForm.resetFields();
    setCompleteModalVisible(true);
  };

  const handleSubmitAssign = async () => {
    try {
      const values = await assignForm.validateFields();
      await repairApi.assign(selectedItem.id, values.technician);
      message.success('维修已派单');
      setAssignModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const handleSubmitComplete = async () => {
    try {
      const values = await completeForm.validateFields();
      const params = {
        partsCost: values.partsCost || 0,
        laborCost: values.laborCost || 0,
        notes: values.notes,
        rootCause: values.rootCause,
      };
      await repairApi.complete(selectedItem.id, params);
      message.success('维修已完成');
      setCompleteModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败：' + (error.message || '未知错误'));
    }
  };

  const stats = {
    total: repairs.length,
    reported: repairs.filter(r => r.status === 'REPORTED').length,
    inProgress: repairs.filter(r => ['ASSIGNED', 'IN_REPAIR'].includes(r.status)).length,
    completed: repairs.filter(r => r.status === 'COMPLETED').length,
    totalCost: repairs.filter(r => r.status === 'COMPLETED').reduce((sum, r) => sum + (r.totalCost || 0), 0),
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
      title: '关联订单',
      dataIndex: 'relatedOrderId',
      key: 'relatedOrderId',
      width: 100,
      render: (val) => val || '-',
    },
    {
      title: '故障类型',
      dataIndex: 'failureType',
      key: 'failureType',
      width: 120,
      render: (val) => failureTypes[val] || val,
    },
    {
      title: '故障描述',
      dataIndex: 'failureDescription',
      key: 'failureDescription',
      width: 200,
      ellipsis: true,
    },
    {
      title: '故障位置',
      dataIndex: 'failureLocation',
      key: 'failureLocation',
      width: 120,
      render: (val) => val || '-',
    },
    {
      title: '维修人员',
      dataIndex: 'assignedTechnician',
      key: 'assignedTechnician',
      width: 100,
      render: (val) => val || '-',
    },
    {
      title: '总费用(元)',
      dataIndex: 'totalCost',
      key: 'totalCost',
      width: 110,
      render: (val) => val ? `¥${val}` : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const info = repairStatus[status] || { color: 'default', name: status };
        return <Tag color={info.color}>{info.name}</Tag>;
      },
    },
    {
      title: '报告时间',
      dataIndex: 'reportedAt',
      key: 'reportedAt',
      width: 160,
      render: (val) => val ? dayjs(val).format('YYYY-MM-DD HH:mm') : '-',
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
          {record.status === 'REPORTED' && (
            <Button
              type="link"
              size="small"
              icon={<UserOutlined />}
              onClick={() => handleAssign(record)}
            >
              派单
            </Button>
          )}
          {record.status === 'ASSIGNED' && (
            <Button
              type="link"
              size="small"
              icon={<ToolOutlined />}
              onClick={() => handleStartRepair(record.id)}
            >
              开始维修
            </Button>
          )}
          {record.status === 'IN_REPAIR' && (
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
              title="维修单总数"
              value={stats.total}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="待派单"
              value={stats.reported}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="维修中"
              value={stats.inProgress}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="stat-card">
            <Statistic
              title="维修总费用"
              value={stats.totalCost}
              prefix="¥"
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="维修单列表"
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
        ) : repairs.length > 0 ? (
          <Table
            columns={columns}
            dataSource={repairs}
            rowKey="id"
            scroll={{ x: 1400 }}
            pagination={{
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
              pageSize: 10,
            }}
          />
        ) : (
          <Empty description="暂无维修单数据" />
        )}
      </Card>

      <Modal
        title="派单给维修人员"
        open={assignModalVisible}
        onOk={handleSubmitAssign}
        onCancel={() => setAssignModalVisible(false)}
        width={400}
      >
        <Form
          form={assignForm}
          layout="vertical"
          className="modal-form"
        >
          <Form.Item
            name="technician"
            label="维修人员"
            rules={[{ required: true, message: '请输入维修人员姓名' }]}
          >
            <Input placeholder="请输入维修人员姓名" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="完成维修"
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
            name="partsCost"
            label="配件费用(元)"
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              step={10}
              placeholder="请输入配件费用"
            />
          </Form.Item>

          <Form.Item
            name="laborCost"
            label="人工费用(元)"
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              step={10}
              placeholder="请输入人工费用"
            />
          </Form.Item>

          <Form.Item
            name="rootCause"
            label="故障根本原因"
          >
            <Input placeholder="请输入故障根本原因" />
          </Form.Item>

          <Form.Item
            name="notes"
            label="维修备注"
          >
            <TextArea
              rows={3}
              placeholder="请输入维修备注信息"
            />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="维修单详情"
        placement="right"
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={500}
      >
        {selectedItem && (
          <div className="drawer-content">
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="维修单ID">{selectedItem.id}</Descriptions.Item>
              <Descriptions.Item label="农机">{selectedItem.machineryName}</Descriptions.Item>
              <Descriptions.Item label="关联订单号">
                {selectedItem.relatedOrderId || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="故障类型">
                {failureTypes[selectedItem.failureType] || selectedItem.failureType}
              </Descriptions.Item>
              <Descriptions.Item label="故障描述">{selectedItem.failureDescription}</Descriptions.Item>
              <Descriptions.Item label="故障位置">{selectedItem.failureLocation || '-'}</Descriptions.Item>
              <Descriptions.Item label="维修人员">{selectedItem.assignedTechnician || '-'}</Descriptions.Item>
              {selectedItem.partsCost && (
                <Descriptions.Item label="配件费用">¥{selectedItem.partsCost}</Descriptions.Item>
              )}
              {selectedItem.laborCost && (
                <Descriptions.Item label="人工费用">¥{selectedItem.laborCost}</Descriptions.Item>
              )}
              {selectedItem.totalCost && (
                <Descriptions.Item label="总费用">
                  <span style={{ fontSize: 16, fontWeight: 'bold' }}>¥{selectedItem.totalCost}</span>
                </Descriptions.Item>
              )}
              {selectedItem.partsReplaced && selectedItem.partsReplaced.length > 0 && (
                <Descriptions.Item label="更换配件">
                  {selectedItem.partsReplaced.join('、')}
                </Descriptions.Item>
              )}
              {selectedItem.failureRootCause && (
                <Descriptions.Item label="根本原因">{selectedItem.failureRootCause}</Descriptions.Item>
              )}
              {selectedItem.repairNotes && (
                <Descriptions.Item label="维修备注">{selectedItem.repairNotes}</Descriptions.Item>
              )}
              <Descriptions.Item label="状态">
                {(() => {
                  const info = repairStatus[selectedItem.status];
                  return info ? <Tag color={info.color}>{info.name}</Tag> : selectedItem.status;
                })()}
              </Descriptions.Item>
              <Descriptions.Item label="报告时间">
                {selectedItem.reportedAt ? dayjs(selectedItem.reportedAt).format('YYYY-MM-DD HH:mm:ss') : '-'}
              </Descriptions.Item>
              {selectedItem.assignedAt && (
                <Descriptions.Item label="派单时间">
                  {dayjs(selectedItem.assignedAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
              {selectedItem.repairedAt && (
                <Descriptions.Item label="完成时间">
                  {dayjs(selectedItem.repairedAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Drawer>
    </div>
  );
}

export default Repairs;