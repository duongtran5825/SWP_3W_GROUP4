import { ClearOutlined, FilterOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, DatePicker, Form, Input, Table, Tag } from 'antd';
import { PageHeader } from '@/components/common/PageHeader';
import { formatDateTime } from '@/utils/format';
import { useTableQuery } from '@/hooks/useTableQuery';
import { ClassQueryState } from '../courses/ClassQueryState';
import { useResource } from './operations';
import './auditPage.css';

const actions = {
  CREATE: 'Tạo',
  UPDATE: 'Cập nhật',
  DELETE: 'Xóa',
  LOGIN: 'Đăng nhập',
  LOGOUT: 'Đăng xuất',
};
const actionTones = {
  CREATE: 'success',
  UPDATE: 'blue',
  DELETE: 'danger',
  LOGIN: 'purple',
  LOGOUT: 'muted',
};

function AuditFilters({ form, filter }) {
  return (
    <>
      <div className="scms-audit-filter-heading">
        <strong>
          <FilterOutlined aria-hidden />
          Bộ lọc nhật ký
        </strong>
        <span>Lọc theo người thực hiện, đối tượng, thao tác hoặc khoảng thời gian.</span>
      </div>
      <Form form={form} layout="vertical" onFinish={filter}>
        <div className="scms-audit-filter-grid">
          <Form.Item className="scms-audit-filter-item" name="search" label="Người thực hiện">
            <Input allowClear placeholder="Tên tài khoản" />
          </Form.Item>
          <Form.Item className="scms-audit-filter-item" name="entity" label="Đối tượng">
            <Input allowClear placeholder="Ví dụ TrainingWork" />
          </Form.Item>
          <Form.Item className="scms-audit-filter-item" name="action" label="Mã thao tác">
            <Input allowClear placeholder="Ví dụ UPDATE" />
          </Form.Item>
          <Form.Item className="scms-audit-filter-item" name="range" label="Thời gian">
            <DatePicker.RangePicker format="DD/MM/YYYY" />
          </Form.Item>
          <div className="scms-audit-filter-actions">
            <Button type="primary" htmlType="submit" icon={<SearchOutlined aria-hidden />}>
              Tìm kiếm
            </Button>
            <Button
              icon={<ClearOutlined aria-hidden />}
              onClick={() => {
                form.resetFields();
                filter({});
              }}
            >
              Đặt lại
            </Button>
          </div>
        </div>
      </Form>
    </>
  );
}

function AuditResults({ query, table }) {
  return (
    <ClassQueryState query={query}>
      <Table
        className="scms-audit-table"
        rowKey="id"
        dataSource={query.data?.data}
        pagination={table.paginationProps(query.data?.meta)}
        onChange={table.onTableChange}
        scroll={{ x: 710 }}
        columns={[
          {
            title: 'Thời gian',
            width: 180,
            render: (_, r) => (
              <span className="scms-audit-time">{formatDateTime(r.createdAt)}</span>
            ),
          },
          {
            title: 'Người thực hiện',
            width: 220,
            render: (_, r) => (
              <span className="scms-audit-actor">{r.user?.fullName ?? 'Hệ thống'}</span>
            ),
          },
          {
            title: 'Thao tác',
            dataIndex: 'action',
            width: 190,
            render: (value) => (
              <Tag
                className={`scms-audit-action scms-audit-action--${actionTones[value] ?? 'muted'}`}
              >
                {actions[value] ?? value} {actions[value] && '· ' + value}
              </Tag>
            ),
          },
          { title: 'Đối tượng', dataIndex: 'entity', width: 220 },
          {
            title: 'Mã đối tượng',
            dataIndex: 'entityId',
            width: 150,
            render: (value) => <span className="scms-audit-id">{value}</span>,
          },
        ]}
      />
    </ClassQueryState>
  );
}

export default function AuditPage() {
  const table = useTableQuery();
  const query = useResource('/audit-logs', table.params);
  const [form] = Form.useForm();
  const filter = ({ range, search, action, entity }) =>
    table.setFilters({
      search: search?.trim() || undefined,
      entity: entity?.trim() || undefined,
      action: action?.trim() || undefined,
      from: range?.[0].startOf('day').toISOString(),
      to: range?.[1].endOf('day').toISOString(),
    });
  return (
    <div className="scms-audit-page">
      <PageHeader
        title="Nhật ký hoạt động"
        subtitle="Tra cứu thao tác theo người thực hiện, đối tượng và thời gian."
        eyebrow="HỆ THỐNG · THEO DÕI HOẠT ĐỘNG"
      />
      <Card className="scms-audit-card">
        <AuditFilters form={form} filter={filter} />
        <AuditResults query={query} table={table} />
      </Card>
    </div>
  );
}
