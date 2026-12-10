import { useQuery } from '@tanstack/react-query';
import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Flex,
  Modal,
  Pagination,
  Row,
  Tag,
  Typography,
} from 'antd';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { useTableQuery } from '@/hooks/useTableQuery';
import { listCoaches } from '@/services/course.service';
import { SPACING } from '@/theme/theme';
import { CoachRatingsPanel } from './CoachRatingsPanel';
import { ClassQueryState } from './ClassQueryState';

function CoachDetail({ coach, onClose }) {
  const { bio, experienceYears, publicPhone, publicEmail } = coach.profile;
  return (
    <Modal open title={coach.fullName} footer={null} width="min(880px, 100%)" onCancel={onClose}>
      <Flex vertical gap="middle">
        {bio && <Typography.Paragraph>{bio}</Typography.Paragraph>}
        {experienceYears > 0 && <div>{experienceYears} năm kinh nghiệm</div>}
        {publicPhone && <div>Điện thoại {publicPhone}</div>}
        {publicEmail && <div>Email {publicEmail}</div>}
        <CoachRatingsPanel coachId={coach.id} />
      </Flex>
    </Modal>
  );
}

function CoachCard({ coach, onView }) {
  return (
    <Card className="scms-coach-card">
      <Flex vertical gap={SPACING.SM} align="start">
        <Avatar size={56}>{coach.fullName?.trim().charAt(0)}</Avatar>
        <Typography.Title level={4}>{coach.fullName}</Typography.Title>
        <Flex wrap gap={SPACING.XS}>
          {coach.subjects.map(({ id, name }) => (
            <Tag key={id} color="blue">
              {name}
            </Tag>
          ))}
        </Flex>
        {coach.profile.experienceYears > 0 && (
          <Typography.Text type="secondary">
            {coach.profile.experienceYears} năm kinh nghiệm
          </Typography.Text>
        )}
        <Button onClick={() => onView(coach)}>Xem hồ sơ</Button>
      </Flex>
    </Card>
  );
}

/** Danh sách HLV đang hoạt động và thông tin đã công khai. */
export default function CoachesPage() {
  const table = useTableQuery();
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const [coach, setCoach] = useState(null);
  const filters = { ...table.params, search: search.trim() || undefined };
  const query = useQuery({
    queryKey: ['coaches', filters],
    queryFn: () => listCoaches(filters),
  });
  const coaches = query.data?.data ?? [];
  return (
    <>
      <PageHeader
        title="Huấn luyện viên"
        subtitle="Tìm huấn luyện viên phù hợp với bộ môn và mục tiêu tập luyện."
      />
      <Flex vertical gap={SPACING.MD}>
        <SearchInput
          key={search}
          aria-label="Tên huấn luyện viên"
          placeholder="Tìm theo tên HLV"
          defaultValue={search}
          onSearch={(value) => {
            table.setFilters({});
            setParams(value.trim() ? { search: value.trim() } : {});
          }}
        />
        <ClassQueryState query={query}>
          {coaches.length === 0 ? (
            <Empty description="Không tìm thấy huấn luyện viên" />
          ) : (
            <Row gutter={[SPACING.MD, SPACING.MD]}>
              {coaches.map((row) => (
                <Col key={row.id} xs={24} md={12} xl={8}>
                  <CoachCard coach={row} onView={setCoach} />
                </Col>
              ))}
            </Row>
          )}
          <Pagination
            {...table.paginationProps(query.data?.meta)}
            onChange={(current, pageSize) => table.onTableChange({ current, pageSize })}
            hideOnSinglePage
          />
        </ClassQueryState>
      </Flex>
      {coach && <CoachDetail coach={coach} onClose={() => setCoach(null)} />}
    </>
  );
}
