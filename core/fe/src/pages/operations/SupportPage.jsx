import { useState } from 'react';
import { Alert, Button, Card, Flex, Form, Input, Modal, Select, Table, Tag, Timeline } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { usePermission } from '@/hooks/usePermission';
import { formatDateTime } from '@/utils/format';
import { PageHeader } from '@/components/common/PageHeader';
import { ClassQueryState } from '../courses/ClassQueryState';
import { BookingMemberPicker } from '../schedule/BookingMemberPicker';
import { useResource, useSave } from './operations';

const labels = {
  NEW: 'Mới',
  PROCESSING: 'Đang xử lý',
  ESCALATED: 'Chuyển quản lý',
  RESOLVED: 'Đã xử lý',
};
const colors = { NEW: 'blue', PROCESSING: 'gold', ESCALATED: 'purple', RESOLVED: 'green' };
const options = Object.entries(labels).map(([value, label]) => ({ value, label }));
const required = [{ required: true }];
const path = '/support';
const statusTag = (status) => <Tag color={colors[status]}>{labels[status]}</Tag>;
const MODAL_WIDTH = 680;
const MODAL_STYLES = {
  body: { maxHeight: 'calc(100vh - 200px)', overflowY: 'auto', paddingRight: 8 },
};

function SupportDialog({ item, close }) {
  const { can } = usePermission();
  const [form] = Form.useForm();
  const [memberId, setMember] = useState();
  const save = useSave(close);
  const locked =
    item.status === 'RESOLVED' || (item.status === 'ESCALATED' && !can(P.SUPPORT_RESOLVE));
  const submit = (values) =>
    save.mutate(
      item.id
        ? {
            method: 'patch',
            path: path + '/' + item.id,
            values: { ...values, previous: item.status },
          }
        : { path, values: { ...values, memberId } },
    );
  return (
    <Modal
      open
      centered
      width={MODAL_WIDTH}
      styles={MODAL_STYLES}
      title={item.subject ?? 'Tạo yêu cầu hỗ trợ'}
      onCancel={close}
      okText="Lưu"
      cancelText="Đóng"
      onOk={form.submit}
      confirmLoading={save.isPending}
      okButtonProps={{ disabled: locked || (!item.id && !memberId) }}
    >
      <Form form={form} layout="vertical" onFinish={submit}>
        {item.id ? (
          <>
            <p>
              {item.member.fullName} · {item.category}
            </p>
            <Timeline
              items={item.history.map((row) => ({
                title: row.actor.fullName + ' · ' + formatDateTime(row.createdAt),
                content: (
                  <div style={{ whiteSpace: 'pre-wrap' }}>
                    {statusTag(row.status)} {row.note}
                  </div>
                ),
              }))}
            />
            {!locked && (
              <Form.Item label="Trạng thái mới" name="status" rules={required}>
                <Select options={options.slice(1)} />
              </Form.Item>
            )}
          </>
        ) : (
          <>
            <BookingMemberPicker memberId={memberId} onSelect={setMember} />
            <Form.Item label="Phân loại" name="category" rules={required}>
              <Select
                options={['Đăng ký lớp', 'Gói tập', 'Thanh toán', 'Tài khoản', 'Khác'].map(
                  (value) => ({ value, label: value }),
                )}
              />
            </Form.Item>
            <Form.Item label="Tiêu đề" name="subject" rules={required}>
              <Input maxLength={160} />
            </Form.Item>
          </>
        )}
        {locked ? (
          <Alert title={labels[item.status]} />
        ) : (
          <Form.Item label="Nội dung và ghi chú xử lý" name="note" rules={required}>
            <Input.TextArea maxLength={2000} rows={4} />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}

export default function SupportPage() {
  const { can } = usePermission();
  const query = useResource(path);
  const [item, setItem] = useState();
  const [status, setStatus] = useState();
  const [keyword, setKeyword] = useState('');
  const rows = query.data?.data.filter(
    (r) =>
      (!status || r.status === status) &&
      [r.member.fullName, r.subject, String(r.id)].some((s) =>
        s.toLowerCase().includes(keyword.toLowerCase()),
      ),
  );
  return (
    <>
      <PageHeader
        title="Hỗ trợ hội viên"
        subtitle="Theo dõi yêu cầu từ khi tiếp nhận đến lúc xử lý xong."
        extra={
          can(P.SUPPORT_RECORD) && (
            <Button type="primary" onClick={() => setItem({})}>
              Tạo yêu cầu
            </Button>
          )
        }
      />
      <Card>
        <Flex wrap gap="small" style={{ marginBottom: 16 }}>
          <Input
            placeholder="Mã, tên hội viên hoặc tiêu đề"
            allowClear
            style={{ maxWidth: 350 }}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            style={{ width: 210 }}
            allowClear
            placeholder="Tất cả trạng thái"
            options={options}
            onChange={setStatus}
          />
        </Flex>
        <ClassQueryState query={query}>
          <Table
            rowKey="id"
            dataSource={rows}
            pagination={{ hideOnSinglePage: true }}
            scroll={{ x: 850 }}
            columns={[
              { title: 'Mã', render: (_, r) => 'YC' + r.id },
              { title: 'Hội viên', render: (_, r) => r.member.fullName },
              { title: 'Yêu cầu', dataIndex: 'subject' },
              { title: 'Phân loại', dataIndex: 'category' },
              { title: 'Trạng thái', dataIndex: 'status', render: statusTag },
              { title: 'Cập nhật', render: (_, r) => formatDateTime(r.updatedAt) },
              {
                title: 'Thao tác',
                render: (_, r) => <Button onClick={() => setItem(r)}>Chi tiết</Button>,
              },
            ]}
          />
        </ClassQueryState>
      </Card>
      {item && <SupportDialog item={item} close={() => setItem(null)} />}
    </>
  );
}
