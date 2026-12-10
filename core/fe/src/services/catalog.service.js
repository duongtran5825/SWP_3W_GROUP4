import { http } from './http';
import { TABLE } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';

export const CATALOG_RESOURCES = Object.freeze({
  SUBJECTS: 'subjects',
  ROOMS: 'rooms',
  ROOM_TYPES: 'room-types',
});

const resourceKey = (resource) => ['catalog', resource];

export const CATALOG_QUERY_KEYS = Object.freeze({
  resource: resourceKey,
  list: (resource, params) => [...resourceKey(resource), params],
  roomTypes: resourceKey(CATALOG_RESOURCES.ROOM_TYPES),
});

/** Lấy bộ môn hoặc phòng theo tên, trạng thái và trang. */
export const listCatalogItems = (resource, params) => http.get(`/${resource}`, { params });

/** Nạp đầy đủ tùy chọn đang hoạt động cho các form cấu hình. */
export async function listActiveCatalogOptions(resource) {
  const params = {
    page: TABLE.DEFAULT_PAGE,
    pageSize: SCHEDULE_UI.OPTION_PAGE_SIZE,
    isActive: 'true',
  };
  const first = await listCatalogItems(resource, params);
  const pageCount = first.meta?.totalPages ?? TABLE.DEFAULT_PAGE;
  const remaining = await Promise.all(
    Array.from({ length: pageCount - TABLE.DEFAULT_PAGE }, (_, index) =>
      listCatalogItems(resource, { ...params, page: params.page + index + 1 }),
    ),
  );
  return [first, ...remaining].flatMap((result) => result.data);
}

/** Sửa theo từng phần để giữ các trường hiện hành không có trong form. */
export const saveCatalogItem = (resource, id, values) =>
  id === undefined ? http.post(`/${resource}`, values) : http.put(`/${resource}/${id}`, values);

/** Ngừng hoạt động trên máy chủ để giữ lịch sử khóa học liên quan. */
export const deactivateCatalogItem = (resource, id) => http.delete(`/${resource}/${id}`);

/** Lấy danh mục loại phòng để chọn loại đang hoạt động khi tạo hoặc sửa phòng. */
export const listRoomTypes = () => http.get('/room-types');

/** Xem các buổi bị ảnh hưởng và phòng có thể chuyển sang. */
export const previewRoomMaintenance = (roomId, params) =>
  http.get(`/rooms/${roomId}/maintenance-preview`, { params });

/** Lưu lịch bảo trì cùng cách xử lý từng buổi được xác nhận. */
export const saveRoomMaintenance = (roomId, values) =>
  http.post(`/rooms/${roomId}/maintenance`, values);
