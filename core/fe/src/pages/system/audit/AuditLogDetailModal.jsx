import { Descriptions, Modal, Tag, Typography } from 'antd';
import {
  formatAuditActor,
  formatAuditEntity,
  formatAuditMetaPretty,
  getAuditActionMeta,
} from '@/utils/auditLog';
import { formatDateTime } from '@/utils/format';

const MODAL_WIDTH = 640;

const metaPreStyle = {
  margin: 0,
  padding: 12,
  borderRadius: 8,
  background: '#f8fafc',
  border: '1px solid #e2e8f0',
  maxHeight: 280,
  overflow: 'auto',
  fontSize: 12,
  lineHeight: 1.5,
};

/** Modal xem chi tiết một bản ghi nhật ký thao tác (S2-45). */
export function AuditLogDetailModal({ record, onClose }) {
  if (!record) return null;

  const actor = formatAuditActor(record);
  const actionMeta = getAuditActionMeta(record.action);
  const prettyMeta = formatAuditMetaPretty(record.meta);

  const items = [
    { key: 'id', label: 'Mã bản ghi', children: `#${record.id}` },
    { key: 'createdAt', label: 'Thời gian', children: formatDateTime(record.createdAt) || '—' },
    {
      key: 'actor',
      label: 'Người thực hiện',
      children: actor.email ? `${actor.name} (${actor.email})` : actor.name,
    },
    {
      key: 'action',
      label: 'Hành động',
      children: <Tag color={actionMeta.color}>{actionMeta.label}</Tag>,
    },
    {
      key: 'entity',
      label: 'Đối tượng',
      children: record.entityId
        ? `${formatAuditEntity(record.entity)} #${record.entityId}`
        : formatAuditEntity(record.entity),
    },
    { key: 'ip', label: 'Địa chỉ IP', children: record.ip || '—' },
  ];

  return (
    <Modal
      open
      centered
      width={MODAL_WIDTH}
      title={`Chi tiết nhật ký #${record.id}`}
      footer={null}
      onCancel={onClose}
      destroyOnHidden
    >
      <Descriptions column={1} bordered size="small" items={items} />
      <div style={{ marginTop: 16 }}>
        <Typography.Text strong style={{ display: 'block', marginBottom: 8 }}>
          Dữ liệu chi tiết (metadata)
        </Typography.Text>
        {prettyMeta ? (
          <pre style={metaPreStyle}>{prettyMeta}</pre>
        ) : (
          <Typography.Text type="secondary">Không có dữ liệu chi tiết bổ sung.</Typography.Text>
        )}
      </div>
    </Modal>
  );
}
