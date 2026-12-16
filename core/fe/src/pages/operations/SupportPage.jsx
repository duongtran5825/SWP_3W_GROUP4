import { useState } from 'react';
import { Button, Card, Flex, Input, Select, Table, Tag } from 'antd';
import { CustomerServiceOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { usePermission } from '@/hooks/usePermission';
import { formatDateTime } from '@/utils/format';
import { PageHeader } from '@/components/common/PageHeader';
import { ClassQueryState } from '../courses/ClassQueryState';
import { SupportDialog, SupportStatusTag } from './SupportDialog';
import { useResource } from './operations';
import { supportStatusOptions } from './supportStatus';
import './supportPage.css';

const path = '/support';
const supportColumns = (setItem) => [
  {
    title: 'Mã',
    width: 88,
    render: (_, r) => <span className="scms-support-ticket-id">YC{r.id}</span>,
  },
  {
    title: 'Hội viên',
    width: 210,
    render: (_, r) => <span className="scms-support-member-name">{r.member.fullName}</span>,
  },
  { title: 'Yêu cầu', dataIndex: 'subject', width: 300, className: 'scms-support-subject' },
  {
    title: 'Phân loại',
    dataIndex: 'category',
    width: 130,
    render: (category) => <Tag className="scms-support-category">{category}</Tag>,
  },
  { title: 'Trạng thái', dataIndex: 'status', width: 130, render: (status) => <SupportStatusTag status={status} /> },
  { title: 'Cập nhật', width: 180, render: (_, r) => formatDateTime(r.updatedAt) },
  {
    title: 'Thao tác',
    width: 120,
    render: (_, r) => (
      <Button icon={<EyeOutlined />} onClick={() => setItem(r)}>
        Chi tiết
      </Button>
    ),
  },
];

export default function SupportPage() {
  const { can } = usePermission();
  const query = useResource(path);
  const [item, setItem] = useState();
  const [status, setStatus] = useState();
  const [keyword, setKeyword] = useState('');
  const rows = query.data?.data.filter(
    (r) =>
      (!status || r.status === status) &&
      [r.member.fullName, r.subject, String(r.id)].some((s) =>
        s.toLowerCase().includes(keyword.toLowerCase()),
      ),
  );
  return (
    <>
      <PageHeader
        title="Hỗ trợ hội viên"
        subtitle="Theo dõi yêu cầu từ khi tiếp nhận đến lúc xử lý xong."
        extra={
          can(P.SUPPORT_RECORD) && (
            <Button
              type="primary"
              icon={<CustomerServiceOutlined />}
              onClick={() => setItem({})}
            >
              Tạo yêu cầu
            </Button>
          )
        }
      />
      <Card className="scms-support-list-card">
        <Flex className="scms-support-filters" wrap gap="small">
          <Input
            placeholder="Mã, tên hội viên hoặc tiêu đề"
            allowClear
            prefix={<SearchOutlined />}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            allowClear
            placeholder="Tất cả trạng thái"
            options={supportStatusOptions}
            onChange={setStatus}
          />
        </Flex>
        <ClassQueryState query={query}>
          <Table
            className="scms-support-table"
            rowKey="id"
            dataSource={rows}
            pagination={{ hideOnSinglePage: true }}
            scroll={{ x: 1158 }}
            columns={supportColumns(setItem)}
          />
        </ClassQueryState>
      </Card>
      {item && <SupportDialog item={item} close={() => setItem(null)} />}
    </>
  );
}
