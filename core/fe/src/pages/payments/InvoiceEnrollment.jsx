import { CalendarOutlined, ReadOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Descriptions, Skeleton, Tag, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { PERMISSIONS } from '@scms/shared';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { getClass } from '@/services/class.service';
import { formatDateTime } from '@/utils/format';
import { ENROLLMENT_STATUS_META, getLinkedEnrollment, invoiceLabel } from './invoiceDetails';

function RegistrationStatus({ enabled, query, enrollment }) {
  if (!enabled) {
    return <Typography.Text type="secondary">Không có quyền xem đăng ký này</Typography.Text>;
  }
  if (query.isPending) return <Skeleton.Input active size="small" />;
  if (query.isError) {
    return (
      <Alert
        type="warning"
        showIcon
        title="Không tải được đăng ký liên quan"
        description={query.error.message}
        action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
      />
    );
  }
  if (!enrollment) {
    return (
      <Typography.Text type="secondary">Chưa tìm thấy đăng ký gắn với hóa đơn này</Typography.Text>
    );
  }
  const status = ENROLLMENT_STATUS_META[enrollment.status];
  return <Tag color={status?.color}>{status?.label ?? enrollment.status}</Tag>;
}

function LinkedCourseName({ course, invoice, own }) {
  if (own && course) {
    return (
      <Link to={generatePath(ROUTES.OPEN_CLASS_DETAIL, { classId: invoice.classId })}>
        {course.name}
      </Link>
    );
  }
  return course?.name ?? invoiceLabel(invoice);
}

function EnrollmentDetails({ course, invoice, own, status }) {
  const enrollment = getLinkedEnrollment(invoice, course);
  return (
    <Descriptions column={1}>
      <Descriptions.Item label="Khóa học">
        <LinkedCourseName course={course} invoice={invoice} own={own} />
      </Descriptions.Item>
      <Descriptions.Item label="Trạng thái đăng ký">
        <RegistrationStatus {...status} enrollment={enrollment} />
      </Descriptions.Item>
      {enrollment?.holdExpiresAt && enrollment.status === 'PENDING_PAYMENT' && (
        <Descriptions.Item label="Hạn giữ chỗ">
          {formatDateTime(enrollment.holdExpiresAt)}
        </Descriptions.Item>
      )}
    </Descriptions>
  );
}

function MembershipTerm({ invoice }) {
  return (
    <Card
      className="invoice-term"
      title={
        <>
          <CalendarOutlined /> Kỳ gói tập
        </>
      }
    >
      <div className="invoice-plan">
        <strong>{invoiceLabel(invoice)}</strong>
        {invoice.durationDays > 0 && <span>{invoice.durationDays} ngày</span>}
      </div>
      <dl className="invoice-dates">
        <div>
          <dt>Bắt đầu</dt>
          <dd>{formatDateTime(invoice.membership.startDate)}</dd>
        </div>
        <div>
          <dt>Kết thúc</dt>
          <dd>{formatDateTime(invoice.membership.endDate)}</dd>
        </div>
      </dl>
    </Card>
  );
}

/** Hiển thị đăng ký theo đúng hội viên, khóa học và hóa đơn trong phạm vi API. */
export default function InvoiceEnrollment({ invoice, viewerId }) {
  const { can } = usePermission();
  const own = viewerId === invoice.userId;
  const classId = invoice.classId;
  const enabled =
    Boolean(classId) &&
    can(PERMISSIONS.CLASS_READ, PERMISSIONS.CLASS_READ_ALL) &&
    (own || can(PERMISSIONS.CLASS_ENROLL_FOR_MEMBER, PERMISSIONS.CLASS_READ_ALL));
  const query = useQuery({
    queryKey: [...QUERY_KEYS.INVOICES, 'enrollment', viewerId, invoice.id, invoice.status],
    queryFn: () => getClass(classId, own ? undefined : { memberId: invoice.userId }),
    enabled,
  });
  if (!classId && invoice.kind === 'MEMBERSHIP' && invoice.membership) {
    return <MembershipTerm invoice={invoice} />;
  }
  if (!classId) return null;

  const course = enabled ? query.data?.data : null;
  return (
    <Card
      title={
        <>
          <ReadOutlined /> Đăng ký liên quan
        </>
      }
    >
      <EnrollmentDetails course={course} invoice={invoice} own={own} status={{ enabled, query }} />
    </Card>
  );
}
