import { useState } from 'react';
import { EditOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Empty, Progress, Segmented, Table, Typography } from 'antd';
import { FeedbackText, RatingScore } from '@/components/common/RatingFeedback';
import { RESULT_LABELS, SUMMARY_STATUS } from '@/constants/courses';
import { CourseResultTag } from '@/pages/course-history/CourseResultTag';
import { SummaryItemModal } from './SummaryItemModal';

const views = [
  { label: 'Kết quả', value: 'results' },
  { label: 'Điểm danh', value: 'attendance' },
];

function StudentResult({ row }) {
  return (
    <>
      <CourseResultTag value={row.result} />
      {row.result !== row.suggestedResult && (
        <div className="scms-student-hint">Gợi ý: {RESULT_LABELS[row.suggestedResult]}</div>
      )}
    </>
  );
}

function StudentComment({ row }) {
  return (
    <>
      {row.comment ? (
        <FeedbackText>{row.comment}</FeedbackText>
      ) : (
        <Typography.Text type="secondary">Chưa có nhận xét</Typography.Text>
      )}
      {row.nextCourse && (
        <div className="scms-next-course">
          <FeedbackText rows={2}>{`Khóa tiếp theo: ${row.nextCourse}`}</FeedbackText>
        </div>
      )}
    </>
  );
}

const resultColumns = [
  {
    title: 'Kết quả',
    key: 'result',
    width: 118,
    className: 'scms-student-result',
    render: (_, row) => <StudentResult row={row} />,
  },
  {
    title: 'Tiến bộ',
    dataIndex: 'progress',
    width: 104,
    className: 'scms-student-progress',
    render: (value) => (
      <>
        <span className="scms-student-label">Tiến bộ</span>
        {value ? (
          <RatingScore rating={value} />
        ) : (
          <Typography.Text type="secondary">Chưa nhập</Typography.Text>
        )}
      </>
    ),
  },
  {
    title: 'Nhận xét và đề xuất',
    key: 'comment',
    className: 'scms-student-comment',
    render: (_, row) => <StudentComment row={row} />,
  },
];

const attendanceColumns = [
  ...[
    ['Có mặt', 'present'],
    ['Vắng', 'absent'],
    ['Xin nghỉ', 'excused'],
    ['Chưa điểm danh', 'missing'],
  ].map(([title, field]) => ({
    title,
    dataIndex: ['attendance', field],
    width: field === 'missing' ? 142 : undefined,
    align: 'center',
    className: 'scms-student-count',
    render: (value) => (
      <>
        <span className="scms-student-label">{title}</span>
        {value}
      </>
    ),
  })),
  {
    title: 'Kết quả gợi ý',
    dataIndex: 'suggestedResult',
    width: 128,
    className: 'scms-student-suggestion',
    render: (value) => (
      <>
        <span className="scms-student-label">Kết quả gợi ý</span>
        <CourseResultTag value={value} />
      </>
    ),
  },
];

/** Tỷ lệ chuyên cần do API tính, bao gồm quy tắc loại trừ các buổi xin nghỉ. */
function studentColumns(attendance, edit) {
  return [
    {
      title: 'Học viên',
      dataIndex: ['member', 'fullName'],
      width: '19%',
      render: (name) => <strong>{name}</strong>,
    },
    {
      title: 'Chuyên cần',
      dataIndex: ['attendance', 'percent'],
      width: 126,
      className: 'scms-student-percent',
      render: (percent) => (
        <>
          <span className="scms-student-label">Chuyên cần</span>
          {percent}%
          <Progress
            percent={percent}
            showInfo={false}
            size="small"
            strokeColor="var(--scms-blue)"
          />
        </>
      ),
    },
    ...(attendance ? attendanceColumns : resultColumns),
    {
      title: 'Thao tác',
      key: 'edit',
      width: 132,
      hidden: !edit || attendance,
      className: 'scms-student-edit',
      render: (_, row) => (
        <Button type="link" icon={<EditOutlined aria-hidden="true" />} onClick={() => edit(row)}>
          Nhập kết quả
        </Button>
      ),
    },
  ];
}

export function SummaryStudents({ summary, canEdit }) {
  const [item, setItem] = useState(null);
  const [view, setView] = useState('results');
  const attendance = view === 'attendance';
  return (
    <Card className="scms-students">
      <header className="scms-students-toolbar">
        <h3>
          Danh sách học viên <span>{summary.items.length}</span>
        </h3>
        <Segmented aria-label="Nội dung tổng kết" options={views} value={view} onChange={setView} />
      </header>
      {summary.items.some((row) => row.attendance.missing > 0) && (
        <Alert
          type="warning"
          showIcon
          title={
            summary.status === SUMMARY_STATUS.DRAFT
              ? 'Còn buổi chưa điểm danh. Hãy kiểm tra trước khi công bố.'
              : 'Bản tổng kết đã công bố có buổi chưa điểm danh.'
          }
        />
      )}
      {attendance && <p>Buổi xin nghỉ không tính vào tỷ lệ chuyên cần.</p>}
      <Table
        rowKey="id"
        className="scms-responsive-table scms-student-table"
        tableLayout="fixed"
        columns={studentColumns(attendance, canEdit ? setItem : null)}
        dataSource={summary.items}
        locale={{
          emptyText: (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Lớp chưa có học viên." />
          ),
        }}
        pagination={false}
      />
      {item && (
        <SummaryItemModal item={item} classId={summary.classId} onClose={() => setItem(null)} />
      )}
    </Card>
  );
}
