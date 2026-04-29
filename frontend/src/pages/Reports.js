import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Select, Button, message, Spin, Empty, Descriptions, Divider, Typography, Space } from 'antd';
import { ReloadOutlined, FileTextOutlined, RiseOutlined, MoneyCollectOutlined, CarOutlined, ThunderboltOutlined, FormOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { reportApi } from '../api';
import dayjs from 'dayjs';

const { Option } = Select;
const { Title, Text } = Typography;

function Reports() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);

  const years = [dayjs().year(), dayjs().year() - 1, dayjs().year() - 2];
  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const loadReport = async () => {
    setLoading(true);
    try {
      const res = await reportApi.getMonthly(selectedYear, selectedMonth);
      setReport(res.data);
    } catch (error) {
      message.error('加载报表失败：' + (error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [selectedYear, selectedMonth]);

  const revenueSummary = report?.revenueSummary || {};
  const fuelSummary = report?.fuelSummary || {};
  const subsidySummary = report?.subsidySummary || {};
  const machineryUsage = report?.machineryUsage?.machineryItems || [];
  const topOrders = report?.topOrders || [];

  const machineryColumns = [
    {
      title: '农机名称',
      dataIndex: 'machineryName',
      key: 'machineryName',
      width: 180,
    },
    {
      title: '类型',
      dataIndex: 'machineryType',
      key: 'machineryType',
      width: 100,
    },
    {
      title: '作业次数',
      dataIndex: 'operationCount',
      key: 'operationCount',
      width: 100,
    },
    {
      title: '总工时(小时)',
      dataIndex: 'totalHours',
      key: 'totalHours',
      width: 120,
      render: (val) => val || 0,
    },
    {
      title: '作业面积(亩)',
      dataIndex: 'totalArea',
      key: 'totalArea',
      width: 120,
      render: (val) => val || 0,
    },
    {
      title: '总收入(元)',
      dataIndex: 'totalRevenue',
      key: 'totalRevenue',
      width: 120,
      render: (val) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>¥{val || 0}</span>,
    },
    {
      title: '油耗(升)',
      dataIndex: 'totalFuelUsed',
      key: 'totalFuelUsed',
      width: 100,
      render: (val) => val || 0,
    },
  ];

  const orderColumns = [
    {
      title: '订单号',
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
      title: '农机',
      dataIndex: 'machineryName',
      key: 'machineryName',
      width: 140,
    },
    {
      title: '面积(亩)',
      dataIndex: 'area',
      key: 'area',
      width: 100,
      render: (val) => val || 0,
    },
    {
      title: '总费用(元)',
      dataIndex: 'totalCost',
      key: 'totalCost',
      width: 120,
      render: (val) => <span style={{ fontWeight: 'bold' }}>¥{val || 0}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const colors = {
          COMPLETED: 'success',
          SETTLED: 'success',
          IN_OPERATION: 'processing',
          DISPATCHED: 'processing',
          PENDING: 'default',
        };
        const names = {
          COMPLETED: '已完成',
          SETTLED: '已结算',
          IN_OPERATION: '作业中',
          DISPATCHED: '已调度',
          PENDING: '待调度',
        };
        return <Tag color={colors[status] || 'default'}>{names[status] || status}</Tag>;
      },
    },
  ];

  return (
    <div>
      <Card
        title={
          <Space>
            <FileTextOutlined />
            <span>月度报表</span>
          </Space>
        }
        extra={
          <Space>
            <Select
              value={selectedYear}
              onChange={setSelectedYear}
              style={{ width: 120 }}
            >
              {years.map(year => (
                <Option key={year} value={year}>{year}年</Option>
              ))}
            </Select>
            <Select
              value={selectedMonth}
              onChange={setSelectedMonth}
              style={{ width: 100 }}
            >
              {months.map(month => (
                <Option key={month} value={month}>{month}月</Option>
              ))}
            </Select>
            <Button icon={<ReloadOutlined />} onClick={loadReport}>
              刷新
            </Button>
          </Space>
        }
      >
        {loading ? (
          <div className="loading-container">
            <Spin size="large" />
          </div>
        ) : report ? (
          <div>
            <Divider>
              <Title level={4} style={{ margin: 0 }}>
                <RiseOutlined style={{ marginRight: 8 }} />
                收益统计
              </Title>
            </Divider>
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={12} sm={6}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="总订单数"
                    value={revenueSummary.totalOrders || 0}
                    prefix={<FormOutlined style={{ color: '#1890ff' }} />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="已完成订单"
                    value={revenueSummary.completedOrders || 0}
                    prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="总营收(元)"
                    value={revenueSummary.totalRevenue || 0}
                    prefix="¥"
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="平均订单值(元)"
                    value={revenueSummary.avgOrderValue || 0}
                    prefix="¥"
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
            </Row>

            {revenueSummary.ordersByType && Object.keys(revenueSummary.ordersByType).length > 0 && (
              <Card title="订单类型分布" size="small" style={{ marginBottom: 24 }}>
                <Row gutter={[16, 8]}>
                  {Object.entries(revenueSummary.ordersByType).map(([type, count]) => (
                    <Col xs={12} sm={6} key={type}>
                      <Tag color="blue" style={{ fontSize: 14, padding: '4px 12px' }}>
                        {type}: {count} 单
                      </Tag>
                    </Col>
                  ))}
                </Row>
              </Card>
            )}

            <Divider>
              <Title level={4} style={{ margin: 0 }}>
                <ThunderboltOutlined style={{ marginRight: 8 }} />
                油耗统计
              </Title>
            </Divider>
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={12} sm={8}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="总油耗(升)"
                    value={fuelSummary.totalFuelUsed || 0}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={8}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="燃油费用(元)"
                    value={fuelSummary.totalFuelCost || 0}
                    prefix="¥"
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={8}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="平均油耗(升/小时)"
                    value={fuelSummary.avgFuelPerHour || 0}
                    valueStyle={{ color: '#13c2c2' }}
                  />
                </Card>
              </Col>
            </Row>

            <Divider>
              <Title level={4} style={{ margin: 0 }}>
                <MoneyCollectOutlined style={{ marginRight: 8 }} />
                补贴统计
              </Title>
            </Divider>
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={12} sm={6}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="补贴申请数"
                    value={subsidySummary.totalApplications || 0}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="已通过申请"
                    value={subsidySummary.approvedApplications || 0}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="补贴总额(元)"
                    value={subsidySummary.totalSubsidyAmount || 0}
                    prefix="¥"
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card className="stat-card" bordered>
                  <Statistic
                    title="平均补贴(元)"
                    value={subsidySummary.avgSubsidyPerOrder || 0}
                    prefix="¥"
                    valueStyle={{ color: '#13c2c2' }}
                  />
                </Card>
              </Col>
            </Row>

            {subsidySummary.subsidyByType && Object.keys(subsidySummary.subsidyByType).length > 0 && (
              <Card title="补贴类型分布" size="small" style={{ marginBottom: 24 }}>
                <Row gutter={[16, 8]}>
                  {Object.entries(subsidySummary.subsidyByType).map(([type, amount]) => (
                    <Col xs={12} sm={6} key={type}>
                      <Tag color="purple" style={{ fontSize: 14, padding: '4px 12px' }}>
                        {type}: ¥{amount}
                      </Tag>
                    </Col>
                  ))}
                </Row>
              </Card>
            )}

            <Divider>
              <Title level={4} style={{ margin: 0 }}>
                <CarOutlined style={{ marginRight: 8 }} />
                农机使用情况
              </Title>
            </Divider>
            <Card style={{ marginBottom: 24 }}>
              {machineryUsage.length > 0 ? (
                <Table
                  columns={machineryColumns}
                  dataSource={machineryUsage}
                  rowKey="machineryId"
                  scroll={{ x: 900 }}
                  pagination={false}
                />
              ) : (
                <Empty description="暂无农机使用数据" />
              )}
            </Card>

            {topOrders.length > 0 && (
              <>
                <Divider>
                  <Title level={4} style={{ margin: 0 }}>
                    <FormOutlined style={{ marginRight: 8 }} />
                    金额最高订单 TOP 10
                  </Title>
                </Divider>
                <Card>
                  <Table
                    columns={orderColumns}
                    dataSource={topOrders}
                    rowKey="orderId"
                    scroll={{ x: 700 }}
                    pagination={false}
                  />
                </Card>
              </>
            )}
          </div>
        ) : (
          <Empty description="暂无报表数据" />
        )}
      </Card>
    </div>
  );
}

export default Reports;