import {
  ArrowRightOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Empty, Flex, Modal, Pagination, Select } from 'antd';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { useTableQuery } from '@/hooks/useTableQuery';
import { CoachBanner } from '@/pages/members/Portrait';
import { listCoaches } from '@/services/course.service';
import { coachDetail, coachSubjects } from '@/services/training.service';
import { SPACING } from '@/theme/theme';
import { ClassQueryState } from './ClassQueryState';
import { CoachOverview } from './CoachOverview';

import './coaches.css';

function CoachTotal({ query }) {
  if (!query.isSuccess) return null;
  return (
    <span className="scms-coach-total" aria-live="polite">
      <TeamOutlined aria-hidden /> {query.data.meta?.total ?? query.data.data.length} huấn luyện
      viên
    </span>
  );
}

function CoachHeader({ coach }) {
  return (
    <CoachBanner
      id={coach.id}
      name={coach.fullName}
      profile={coach.profile}
      subjects={coach.subjects}
    />
  );
}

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
  return (
    <Modal
      open
      centered
      title="Hồ sơ huấn luyện viên"
      footer={null}
      width={760}
      className="scms-coach-dialog"
      onCancel={onClose}
    >
      <div className="scms-coach-detail">
        <CoachHeader coach={coach} />
        <CoachOverview coach={coach} />
      </div>
    </Modal>
  );
}

function CoachCard({ coach, onView }) {
  const { profile, subjects } = coach;
  const { experienceYears = 0, bio = '', certifications = [] } = profile;

  const bioText = bio.trim()
    ? bio.trim()
    : subjects.length > 0
      ? `Huấn luyện viên phụ trách bộ môn ${subjects.map((s) => s.name).join(', ')} tại trung tâm.`
      : 'Huấn luyện viên tại trung tâm.';

  return (
    <div className="scms-coach-card">
      <CoachHeader coach={coach} />
      <div className="scms-coach-card-body">
        <div className="scms-coach-card-content">
          {/* Pills Row (Kinh nghiệm & Số chứng chỉ) */}
          {(experienceYears > 0 || certifications.length > 0) && (
            <div className="scms-coach-card-pills">
              {experienceYears > 0 && (
                <span className="scms-pill scms-pill-gold">
                  <TrophyOutlined /> {experienceYears} năm kinh nghiệm
                </span>
              )}
              {certifications.length > 0 && (
                <span className="scms-pill scms-pill-blue">
                  <SafetyCertificateOutlined /> {certifications.length} chứng chỉ
                </span>
              )}
            </div>
          )}

          {/* Short Bio (line-clamp-2 text-sm text-slate-600) */}
          <p className="scms-coach-card-bio">{bioText}</p>
        </div>

        {/* Action Button */}
        <button type="button" className="scms-coach-card-btn" onClick={() => onView(coach)}>
          <span>Xem hồ sơ chi tiết</span>
          <ArrowRightOutlined />
        </button>
      </div>
    </div>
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
        <div className="scms-coach-filters">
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
          <Select
            aria-label="Bộ môn"
            placeholder="Tất cả bộ môn"
            allowClear
            loading={subjects.isPending}
            options={subjects.data?.data}
            fieldNames={{ label: 'name', value: 'id' }}
            onChange={(subjectId) => table.setFilters({ subjectId })}
          />
          <CoachTotal query={query} />
        </div>
        {subjects.isError && <Button onClick={() => subjects.refetch()}>Tải lại bộ môn</Button>}
        <ClassQueryState query={query}>
          {coaches.length === 0 ? (
            <Empty description="Không tìm thấy huấn luyện viên" />
          ) : (
            <div className="scms-coach-grid">
              {coaches.map((row) => (
                <CoachCard key={row.id} coach={row} onView={setCoach} />
              ))}
            </div>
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
