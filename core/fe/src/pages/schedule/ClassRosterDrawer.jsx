import { Descriptions, Drawer, Space } from 'antd';
import { ClassRosterPanel } from '@/components/courses/ClassRosterPanel';
import { ClassStatusTag } from '@/pages/courses/ClassStatusTag';
import { formatDate } from '@/utils/format';

function buildClassMetaItems(selectedClass) {
  const capacityText =
    selectedClass.capacity !== null
      ? `${selectedClass.enrolledCount ?? 0}/${selectedClass.capacity}`
      : '—';
  const scheduleDates =
    selectedClass.startsOn && selectedClass.endsOn
      ? `${formatDate(selectedClass.startsOn)} – ${formatDate(selectedClass.endsOn)}`
      : null;
  return [
    { key: 'subject', label: 'Bộ môn', children: selectedClass.subjectName },
    { key: 'room', label: 'Phòng tập', children: selectedClass.roomName },
    { key: 'instructor', label: 'Huấn luyện viên', children: selectedClass.instructorName },
    { key: 'capacity', label: 'Sĩ số đăng ký', children: capacityText },
    ...(scheduleDates ? [{ key: 'dates', label: 'Thời gian khóa', children: scheduleDates }] : []),
    ...(selectedClass.status
      ? [
          {
            key: 'status',
            label: 'Trạng thái lớp',
            children: <ClassStatusTag status={selectedClass.status} />,
          },
        ]
      : []),
  ];
}

/** Ngăn trượt hiển thị danh sách học viên của lớp từ màn Lịch dạy (Màn 11 - S2-42). */
export function ClassRosterDrawer({ selectedClass, onClose }) {
  return (
    <Drawer
      open={Boolean(selectedClass)}
      onClose={onClose}
      title={selectedClass ? `Danh sách học viên · ${selectedClass.name}` : 'Danh sách học viên'}
      size="large"
      destroyOnHidden
    >
      {selectedClass && (
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
          <Descriptions
            bordered
            size="small"
            column={{ xs: 1, sm: 2 }}
            items={buildClassMetaItems(selectedClass)}
          />
          <ClassRosterPanel key={selectedClass.id} classId={selectedClass.id} />
        </Space>
      )}
    </Drawer>
  );
}
