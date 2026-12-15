import { AppstoreOutlined, TeamOutlined } from '@ant-design/icons';
import { Card } from 'antd';
import { StatusTag } from '@/components/common/StatusTag';
import { catalogPhoto } from './catalogPhoto';

export function ResourceCard({ item, isRoom, statusMeta, children }) {
  return (
    <Card
      className="scms-resource-catalog__card"
      cover={
        <div className="scms-catalog-cover">
          <img src={catalogPhoto(item, isRoom)} alt="" loading="lazy" width="960" height="560" />
          <StatusTag value={String(item.isActive)} meta={statusMeta} />
        </div>
      }
    >
      <h3>{item.name}</h3>
      {isRoom && (
        <div className="scms-room-meta">
          <span>
            <AppstoreOutlined aria-hidden />
            {item.roomType?.name ?? 'Chưa phân loại'}
          </span>
          <span>
            <TeamOutlined aria-hidden />
            Sức chứa: {item.capacity} người
          </span>
        </div>
      )}
      {!isRoom && (
        <p>{item.sessionCount ? item.sessionCount + ' buổi / khóa' : 'Chưa cấu hình số buổi'}</p>
      )}
      {item.description && <p>{item.description}</p>}
      {children}
    </Card>
  );
}
