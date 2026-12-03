import { http } from './http';

export const CATALOG_RESOURCES = Object.freeze({ SUBJECTS: 'subjects', ROOMS: 'rooms' });

const resourceKey = (resource) => ['catalog', resource];

export const CATALOG_QUERY_KEYS = Object.freeze({
  resource: resourceKey,
  list: (resource, params) => [...resourceKey(resource), params],
  roomTypes: resourceKey('room-types'),
});

/** Lấy bộ môn hoặc phòng theo tên, trạng thái và trang. */
export const listCatalogItems = (resource, params) => http.get(`/${resource}`, { params });

/** Sửa theo từng phần để giữ các trường hiện hành không có trong form. */
export const saveCatalogItem = (resource, id, values) =>
  id === undefined ? http.post(`/${resource}`, values) : http.put(`/${resource}/${id}`, values);

/** Ngừng hoạt động trên máy chủ để giữ lịch sử khóa học liên quan. */
export const deactivateCatalogItem = (resource, id) => http.delete(`/${resource}/${id}`);

/** Lấy danh mục loại phòng để chọn loại đang hoạt động khi tạo hoặc sửa phòng. */
export const listRoomTypes = () => http.get('/room-types');
