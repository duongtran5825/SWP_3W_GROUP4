import { Empty, Flex, Table, Tag, Typography } from 'antd';
import { SUMMARY_LABELS } from '@/constants/courses';
import { percent } from './reportValues';
export function Courses({ data }) {
  if (!data.items.length) return <Empty description="Không có khóa học trong kỳ" />;
  return (
    <Flex vertical gap="middle">
      <Typography.Text strong>
        Đã công bố {data.published}/{data.total} khóa · {percent(data.completionPercent)}
      </Typography.Text>
      <Table
        rowKey="id"
        size="small"
        scroll={{ x: 900 }}
        dataSource={data.items}
        columns={[
          {
            title: 'Khóa học',
            dataIndex: 'className',
            filterSearch: true,
            filters: data.items.map((i) => ({ text: i.className, value: i.classId })),
            onFilter: (v, r) => v === r.classId,
          },
          { title: 'HLV', render: (_, row) => row.coach.fullName },
          { title: 'Bộ môn', dataIndex: 'subjectName' },
          {
            title: 'Trạng thái',
            filters: Object.entries(SUMMARY_LABELS).map(([value, text]) => ({ value, text })),
            onFilter: (v, r) => r.status === v,
            render: (_, r) => (
              <Tag color={r.overdue ? 'error' : r.submitted ? 'success' : 'default'}>
                {r.overdue ? 'Quá hạn' : SUMMARY_LABELS[r.status]}
              </Tag>
            ),
          },
          { title: 'Đạt / học viên', render: (_, r) => r.passed + ' / ' + r.studentCount },
          { title: 'Chuyên cần', dataIndex: 'attendancePercent', render: percent },
          { title: 'Điểm lớp', dataIndex: 'courseStars', render: (v) => (v ? v.toFixed(1) : '—') },
          { title: 'Điểm HLV', dataIndex: 'coachStars', render: (v) => (v ? v.toFixed(1) : '—') },
        ]}
      />
      <Typography.Text type="secondary">
        Bộ lọc tại cột chỉ áp dụng cho bảng. Tệp Excel gồm tất cả khóa theo kỳ, bộ môn và HLV đã
        chọn.
      </Typography.Text>
    </Flex>
  );
}
