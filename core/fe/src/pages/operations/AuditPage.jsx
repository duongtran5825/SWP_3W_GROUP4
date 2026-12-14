import { Button, Card, DatePicker, Flex, Form, Input, Table, Tag } from 'antd';
import { PageHeader } from '@/components/common/PageHeader';
import { formatDateTime } from '@/utils/format';
import { useTableQuery } from '@/hooks/useTableQuery';
import { ClassQueryState } from '../courses/ClassQueryState';
import { useResource } from './operations';

const actions = {
  CREATE: 'Tạo',
  UPDATE: 'Cập nhật',
  DELETE: 'Xóa',
  LOGIN: 'Đăng nhập',
  LOGOUT: 'Đăng xuất',
};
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
    <>
      <PageHeader
        title="Nhật ký hoạt động"
        subtitle="Tra cứu thao tác theo người thực hiện, đối tượng và thời gian."
      />
      <Card>
        <Form form={form} layout="vertical" onFinish={filter}>
          <Flex gap="small" wrap align="end">
            <Form.Item name="search" label="Người thực hiện">
              <Input allowClear placeholder="Tên tài khoản" />
            </Form.Item>
            <Form.Item name="entity" label="Đối tượng">
              <Input allowClear placeholder="Ví dụ TrainingWork" />
            </Form.Item>
            <Form.Item name="action" label="Mã thao tác">
              <Input allowClear placeholder="Ví dụ UPDATE" />
            </Form.Item>
            <Form.Item name="range" label="Thời gian">
              <DatePicker.RangePicker format="DD/MM/YYYY" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Tìm kiếm
              </Button>
            </Form.Item>
            <Form.Item>
              <Button
                onClick={() => {
                  form.resetFields();
                  filter({});
                }}
              >
                Đặt lại
              </Button>
            </Form.Item>
          </Flex>
        </Form>
        <ClassQueryState query={query}>
          <Table
            rowKey="id"
            dataSource={query.data?.data}
            pagination={table.paginationProps(query.data?.meta)}
            onChange={table.onTableChange}
            scroll={{ x: 710 }}
            columns={[
              { title: 'Thời gian', render: (_, r) => formatDateTime(r.createdAt) },
              { title: 'Người thực hiện', render: (_, r) => r.user?.fullName ?? 'Hệ thống' },
              {
                title: 'Thao tác',
                dataIndex: 'action',
                render: (value) => (
                  <Tag color="blue">
                    {actions[value] ?? value} {actions[value] && '· ' + value}
                  </Tag>
                ),
              },
              { title: 'Đối tượng', dataIndex: 'entity' },
              { title: 'Mã đối tượng', dataIndex: 'entityId' },
            ]}
          />
        </ClassQueryState>
      </Card>
    </>
  );
}
