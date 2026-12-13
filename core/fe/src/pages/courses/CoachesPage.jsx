import { Portrait } from '@/pages/members/Portrait';
import { coachDetail, coachSubjects } from '@/services/training.service';
import { useQuery } from '@tanstack/react-query';
import {
  Select,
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

function CoachDetail({ coach: selected, onClose }) {
  const query = useQuery({
    queryKey: ['directory-detail', selected.id],
    queryFn: () => coachDetail(selected.id),
    gcTime: 0,
  });
  const coach = query.data?.data;
  if (!coach || query.isError)
    return (
      <Modal open footer={null} onCancel={onClose} title={selected.fullName}>
        <ClassQueryState query={query} />
      </Modal>
    );
  const { bio, experienceYears, publicPhone, publicEmail } = coach.profile;
  return (
    <Modal open title={coach.fullName} footer={null} width="min(880px, 100%)" onCancel={onClose}>
      <Flex vertical gap="middle">
        <Portrait id={coach.id} available={coach.profile.avatarAvailable} name={coach.fullName} />
        <div>{coach.subjects.map((s) => s.name).join(' · ')}</div>
        {coach.profile.certifications.length > 0 && (
          <div>Chứng chỉ · {coach.profile.certifications.join(', ')}</div>
        )}
        {coach.profile.zalo && <div>Zalo {coach.profile.zalo}</div>}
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
        <Portrait id={coach.id} available={coach.profile.avatarAvailable} name={coach.fullName} />
        <Typography.Title level={3}>{coach.fullName}</Typography.Title>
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
  const subjects = useQuery({ queryKey: ['coach-subjects'], queryFn: coachSubjects });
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
        <Flex gap="small" wrap>
          <SearchInput
            style={{ flex: '1 1 280px' }}
            key={search}
            aria-label="Tên huấn luyện viên"
            placeholder="Tìm theo tên HLV"
            defaultValue={search}
            onSearch={(value) => {
              table.setFilters({});
              setParams(value.trim() ? { search: value.trim() } : {});
            }}
          />
          <Select
            aria-label="Bộ môn"
            style={{ minWidth: 220 }}
            placeholder="Tất cả bộ môn"
            allowClear
            loading={subjects.isPending}
            options={subjects.data?.data}
            fieldNames={{ label: 'name', value: 'id' }}
            onChange={(subjectId) => table.setFilters({ subjectId })}
          />
        </Flex>
        {subjects.isError && <Button onClick={() => subjects.refetch()}>Tải lại bộ môn</Button>}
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
