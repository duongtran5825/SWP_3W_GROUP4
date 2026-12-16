import { useState } from 'react';
import { Alert, Form, Input, Modal, Select, Tag, Timeline } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { usePermission } from '@/hooks/usePermission';
import { formatDateTime } from '@/utils/format';
import { BookingMemberPicker } from '../schedule/BookingMemberPicker';
import { useSave } from './operations';
import { supportStatusColors, supportStatusLabels, supportStatusOptions } from './supportStatus';
import './supportDialog.css';

const required = [{ required: true }];
const path = '/support';
const MODAL_WIDTH = 680;
const MODAL_STYLES = {
  body: { maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' },
};

export function SupportStatusTag({ status }) {
  return (
    <Tag
      className={`scms-support-status scms-support-status--${status.toLowerCase()}`}
      color={supportStatusColors[status]}
    >
      {supportStatusLabels[status]}
    </Tag>
  );
}

function TicketHistory({ item, locked }) {
  return (
    <>
      <div className="scms-support-summary">
        <span className="scms-support-ticket-id">YC{item.id}</span>
        <strong>{item.member.fullName}</strong>
        <Tag>{item.category}</Tag>
        <SupportStatusTag status={item.status} />
      </div>
      <Timeline
        className="scms-support-timeline"
        items={item.history.map((row) => ({
          content: (
            <article className="scms-support-history-entry">
              <header className="scms-support-history-entry__header">
                <strong>{row.actor.fullName}</strong>
                <time dateTime={row.createdAt}>{formatDateTime(row.createdAt)}</time>
                <SupportStatusTag status={row.status} />
              </header>
              <p className="scms-support-history-entry__note">{row.note}</p>
            </article>
          ),
        }))}
      />
      {!locked && (
        <Form.Item
          className="scms-support-field scms-support-status-field"
          label="Trạng thái mới"
          name="status"
          rules={required}
        >
          <Select options={supportStatusOptions.slice(1)} />
        </Form.Item>
      )}
    </>
  );
}

function NewRequestFields({ memberId, setMember }) {
  return (
    <>
      <div className="scms-support-member-picker">
        <BookingMemberPicker
          memberId={memberId}
          onSelect={setMember}
          description="Tìm hội viên theo tên, email hoặc số điện thoại để liên kết yêu cầu hỗ trợ."
        />
      </div>
      <Form.Item className="scms-support-field" label="Phân loại" name="category" rules={required}>
        <Select
          options={['Đăng ký lớp', 'Gói tập', 'Thanh toán', 'Tài khoản', 'Khác'].map((value) => ({
            value,
            label: value,
          }))}
        />
      </Form.Item>
      <Form.Item className="scms-support-field" label="Tiêu đề" name="subject" rules={required}>
        <Input maxLength={160} />
      </Form.Item>
    </>
  );
}

export function SupportDialog({ item, close }) {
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
      className="scms-support-modal"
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
      <Form className="scms-support-form" form={form} layout="vertical" onFinish={submit}>
        {item.id ? (
          <TicketHistory item={item} locked={locked} />
        ) : (
          <NewRequestFields memberId={memberId} setMember={setMember} />
        )}
        {locked ? (
          <Alert title={supportStatusLabels[item.status]} />
        ) : (
          <Form.Item
            className="scms-support-field"
            label="Nội dung và ghi chú xử lý"
            name="note"
            rules={required}
          >
            <Input.TextArea maxLength={2000} rows={4} showCount />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
