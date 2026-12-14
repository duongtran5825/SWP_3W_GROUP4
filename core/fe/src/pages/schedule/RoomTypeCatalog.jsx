import { EditOutlined, HomeOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Flex, Input, Pagination, Select, Tag } from 'antd';
import { useState } from 'react';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { catalogPhoto } from '@/pages/courses/catalogPhoto';
import '../courses/resourceCatalog.css';
import './roomTypes.css';

const PAGE_SIZE = 9;
const statuses = [
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'inactive', label: 'Ngừng hoạt động' },
];
const normalize = (value) =>
  value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim();

function RoomTypeCard({ item, onEdit }) {
  const { name, subjects, isSelfTrainingArea, roomCount, isActive, description } = item;
  return (
    <Card
      className="scms-resource-catalog__card scms-room-type"
      cover={
        <div className="scms-catalog-cover">
          <img
            src={catalogPhoto(
              { name, roomType: subjects.length === 1 ? subjects[0] : undefined },
              true,
            )}
            alt=""
            loading="lazy"
          />
          <Tag color={isActive ? 'success' : 'default'}>
            {isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'}
          </Tag>
        </div>
      }
    >
      <div className="scms-type-title">
        <h3>{name}</h3>
        <span>
          <HomeOutlined /> {roomCount} phòng
        </span>
      </div>
      {description && <p>{description}</p>}
      <div className="scms-type-subjects">
        <strong>Bộ môn phù hợp</strong>
        <Flex wrap gap="small">
          {subjects.length
            ? subjects.map((subject) => (
                <Tag color="blue" key={subject.id}>
                  {subject.name}
                </Tag>
              ))
            : 'Chưa gán bộ môn'}
        </Flex>
      </div>
      <div className="scms-type-footer">
        <span>
          <UserOutlined /> {isSelfTrainingArea ? 'Có khu tự tập' : 'Không có khu tự tập'}
        </span>
        {onEdit && (
          <Button icon={<EditOutlined />} onClick={() => onEdit(item)}>
            Chỉnh sửa
          </Button>
        )}
      </div>
    </Card>
  );
}

export function RoomTypeCatalog({ query, rows, createButton, onEdit }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState();
  const [page, setPage] = useState(1);
  const keyword = normalize(search);
  const matches = rows.filter(
    (row) =>
      (!status || row.isActive === (status === 'active')) &&
      [row, ...row.subjects].some(({ name }) => normalize(name).includes(keyword)),
  );
  const current = Math.min(page, Math.ceil(matches.length / PAGE_SIZE) || 1);
  const start = (current - 1) * PAGE_SIZE;
  const rooms = matches.reduce((sum, row) => sum + row.roomCount, 0);
  return (
    <section className="scms-type-list">
      <div className="scms-type-toolbar">
        <Input
          aria-label="Tìm loại phòng hoặc bộ môn"
          placeholder="Tìm loại phòng hoặc bộ môn"
          prefix={<SearchOutlined />}
          allowClear
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <Select
          aria-label="Trạng thái loại phòng"
          placeholder="Tất cả trạng thái"
          options={statuses}
          allowClear
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        {createButton}
      </div>
      <ClassQueryState query={query}>
        <div className="scms-type-count" role="status">
          {matches.length} loại phòng · {rooms} phòng tập
        </div>
        {matches.length ? (
          <div className="scms-resource-catalog__grid">
            {matches.slice(start, start + PAGE_SIZE).map((item) => (
              <RoomTypeCard key={item.id} item={item} onEdit={onEdit} />
            ))}
          </div>
        ) : (
          <Empty description="Không tìm thấy loại phòng phù hợp" />
        )}
        <Pagination
          align="end"
          current={current}
          pageSize={PAGE_SIZE}
          total={matches.length}
          onChange={setPage}
          hideOnSinglePage
          showSizeChanger={false}
        />
      </ClassQueryState>
    </section>
  );
}
