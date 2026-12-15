import { Card, Form, Table, Typography } from 'antd';
import { useMemo } from 'react';
import { TABLE } from '@/constants';
import { formatDateTime } from '@/utils/format';
import { previewClassSessions } from './classEditorValues';

const SESSION_COLUMNS = [
  { title: 'Buổi', dataIndex: 'number', width: 68 },
  { title: 'Bắt đầu', dataIndex: 'startAt', render: formatDateTime },
  { title: 'Kết thúc', dataIndex: 'endAt', render: formatDateTime },
];

/** Hiển thị lịch dự kiến theo mẫu tuần mà không ghi đè phiên đã lưu. */
export function ClassSessionPreview({ editing }) {
  const startsOn = Form.useWatch('startsOn');
  const endsOn = Form.useWatch('endsOn');
  const weeklySchedule = Form.useWatch('weeklySchedule');
  const rows = useMemo(
    () =>
      previewClassSessions({ startsOn, endsOn, weeklySchedule }).map((session, index) => ({
        ...session,
        number: index + 1,
      })),
    [startsOn, endsOn, weeklySchedule],
  );

  return (
    <Card title="Lịch từng buổi dự kiến" extra={`${rows.length} buổi`}>
      {editing && (
        <Typography.Paragraph type="secondary">
          Máy chủ giữ lịch sử các buổi đã diễn ra và kiểm tra ảnh hưởng đến các buổi sắp tới trước
          khi lưu.
        </Typography.Paragraph>
      )}
      <Table
        rowKey="key"
        size="small"
        columns={SESSION_COLUMNS}
        dataSource={rows}
        pagination={{ pageSize: TABLE.DEFAULT_PAGE_SIZE, hideOnSinglePage: true }}
        locale={{ emptyText: 'Chưa có buổi sắp tới trong khoảng ngày và giờ đã nhập' }}
      />
    </Card>
  );
}
