import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS, TABLE } from '@/constants';
import {
  CATALOG_QUERY_KEYS,
  CATALOG_RESOURCES,
  listCatalogItems,
} from '@/services/catalog.service';
import { listClassCoaches, listOperatingFrames } from '@/services/classEditor.service';

const ACTIVE = 'true';
const OPTIONS_PAGE_SIZE = 100;

async function listActiveOptions(resource) {
  const params = { page: TABLE.DEFAULT_PAGE, pageSize: OPTIONS_PAGE_SIZE, isActive: ACTIVE };
  const first = await listCatalogItems(resource, params);
  const pageCount = first.meta?.totalPages ?? TABLE.DEFAULT_PAGE;
  const remaining = await Promise.all(
    Array.from({ length: pageCount - TABLE.DEFAULT_PAGE }, (_, index) =>
      listCatalogItems(resource, { ...params, page: params.page + index + 1 }),
    ),
  );
  return [first, ...remaining].flatMap((result) => result.data);
}

/** Danh mục lớp được đọc theo quyền tài nguyên và làm mới cùng danh mục quản lý. */
export function useClassEditorOptions() {
  const subjects = useQuery({
    queryKey: [...CATALOG_QUERY_KEYS.resource(CATALOG_RESOURCES.SUBJECTS), 'active-options'],
    queryFn: () => listActiveOptions(CATALOG_RESOURCES.SUBJECTS),
  });
  const rooms = useQuery({
    queryKey: [...CATALOG_QUERY_KEYS.resource(CATALOG_RESOURCES.ROOMS), 'active-options'],
    queryFn: () => listActiveOptions(CATALOG_RESOURCES.ROOMS),
  });
  const coaches = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'editor', 'coaches'],
    queryFn: async () => (await listClassCoaches()).data,
  });
  const frames = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'editor', 'frames'],
    queryFn: async () => (await listOperatingFrames()).data.filter((frame) => frame.isActive),
  });
  return { subjects, rooms, coaches, frames };
}
