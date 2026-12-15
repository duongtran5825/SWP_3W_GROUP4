import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRightOutlined,
  CalendarOutlined,
  ReadOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Button, Card, Empty, Pagination, Tag } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { TABLE } from '@/constants';
import { CLASS_STATUS, ENROLLMENT_STATUS_META } from '@/constants/classes';
import { useAuth } from '@/hooks/useAuth';
import { listCourseHistory } from '@/services/courseHistory.service';
import { formatDate } from '@/utils/format';
import { COURSE_ENROLLMENT_LABELS } from '@/utils/courseHistory';
import { ClassCover } from '@/pages/courses/ClassCover';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { ClassStatusTag } from '@/pages/courses/ClassStatusTag';
import { CourseHistoryDetail } from './CourseHistoryDetail';
import './courseHistory.css';

function CourseCard({ item, onSelect }) {
  const { enrollmentStatus, status } = item;
  const ended = status === CLASS_STATUS.COMPLETED || status === CLASS_STATUS.CANCELLED;
  return (
    <Card
      className="scms-history-course"
      cover={
        <div className="scms-history-cover">
          <ClassCover subject={{ name: item.subject }} loading="lazy" />
          <strong>{item.subject}</strong>
          <span>
            <ReadOutlined /> {item.totalSessions} buổi
          </span>
        </div>
      }
    >
      <h3>{item.name}</h3>
      <div className="scms-history-info">
        <span>
          <UserOutlined /> {item.coach?.fullName || 'Chưa phân công HLV'}
        </span>
        <span>
          <CalendarOutlined /> {formatDate(item.startsOn)} – {formatDate(item.endsOn)}
        </span>
      </div>
      <div className="scms-history-state">
        <Tag variant="filled" color={ENROLLMENT_STATUS_META[enrollmentStatus]?.color}>
          {COURSE_ENROLLMENT_LABELS[enrollmentStatus] ?? 'Khóa học trong lịch sử'}
        </Tag>
        {ended && <ClassStatusTag status={status} />}
      </div>
      <Button
        block
        type="text"
        icon={<ArrowRightOutlined />}
        iconPlacement="end"
        onClick={() => onSelect(item.id)}
      >
        Xem các buổi học
      </Button>
    </Card>
  );
}

function CourseGrid({ courses, search, onSelect }) {
  return courses.length ? (
    <div className="scms-history-grid">
      {courses.map((item) => (
        <CourseCard key={item.id} item={item} onSelect={onSelect} />
      ))}
    </div>
  ) : (
    <Empty
      description={search ? 'Không tìm thấy khóa học phù hợp' : 'Chưa có khóa học trong lịch sử'}
    />
  );
}

const initialView = {
  selected: null,
  params: { page: TABLE.DEFAULT_PAGE, pageSize: TABLE.DEFAULT_PAGE_SIZE },
};

function useCourseView(view, onViewChange) {
  const [localView, setLocalView] = useState(initialView);
  const { selected, params } = view ?? localView;
  const update = onViewChange ?? setLocalView;
  const setSelected = (id) => update({ selected: id, params });
  const changeList = (patch) => update({ selected: null, params: { ...params, ...patch } });
  return { selected, params, setSelected, changeList };
}

/** Trang hội viên lưu lựa chọn theo lịch sử điều hướng, ngăn hồ sơ quản lý lưu riêng. */
export function CourseHistoryPanel({ memberId, view, onViewChange }) {
  const { user } = useAuth();
  const { selected, params, setSelected, changeList } = useCourseView(view, onViewChange);
  const query = useQuery({
    queryKey: ['course-history-list', user?.id, memberId, params],
    queryFn: () => listCourseHistory(params, memberId),
    enabled: selected === null,
  });
  if (selected)
    return (
      <CourseHistoryDetail
        key={`${memberId}-${selected}`}
        classId={selected}
        memberId={memberId}
        onBack={() => setSelected(null)}
      />
    );
  const { data: courses = [], meta } = query.data ?? {};
  const total = meta?.total ?? courses.length;
  return (
    <section className="scms-history-courses" aria-label="Danh sách khóa học">
      <div className="scms-history-toolbar">
        <h3>
          Khóa học{!memberId && ' của tôi'}{' '}
          {query.isSuccess && <span aria-live="polite">{total}</span>}
        </h3>
        <SearchInput
          aria-label="Tìm khóa học trong lịch sử"
          placeholder="Tìm theo tên khóa học"
          defaultValue={params.search}
          onSearch={(search) =>
            changeList({ page: TABLE.DEFAULT_PAGE, search: search.trim() || undefined })
          }
        />
      </div>
      <ClassQueryState query={query}>
        <CourseGrid courses={courses} search={params.search} onSelect={setSelected} />
        <Pagination
          current={params.page}
          pageSize={params.pageSize}
          total={total}
          showSizeChanger
          pageSizeOptions={TABLE.PAGE_SIZE_OPTIONS}
          showTotal={(total) => `Tổng ${total}`}
          responsive
          hideOnSinglePage={params.pageSize === TABLE.DEFAULT_PAGE_SIZE}
          onChange={(page, pageSize) => changeList({ page, pageSize })}
        />
      </ClassQueryState>
    </section>
  );
}
