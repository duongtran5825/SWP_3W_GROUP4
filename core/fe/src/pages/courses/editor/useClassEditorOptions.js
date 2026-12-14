import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants';
import {
  CATALOG_QUERY_KEYS,
  CATALOG_RESOURCES,
  listActiveCatalogOptions,
} from '@/services/catalog.service';
import { listClassCoaches, listOperatingFrames } from '@/services/classEditor.service';

/** Danh mục lớp được đọc theo quyền tài nguyên và làm mới cùng danh mục quản lý. */
export function useClassEditorOptions() {
  const subjects = useQuery({
    queryKey: [...CATALOG_QUERY_KEYS.resource(CATALOG_RESOURCES.SUBJECTS), 'active-options'],
    queryFn: () => listActiveCatalogOptions(CATALOG_RESOURCES.SUBJECTS),
  });
  const rooms = useQuery({
    queryKey: [...CATALOG_QUERY_KEYS.resource(CATALOG_RESOURCES.ROOMS), 'active-options'],
    queryFn: () => listActiveCatalogOptions(CATALOG_RESOURCES.ROOMS),
  });
  const coaches = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'editor', 'coaches'],
    queryFn: async () => (await listClassCoaches()).data,
  });
  const frames = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'editor', 'frames'],
    queryFn: listOperatingFrames,
    select: ({ data }) => data.filter((frame) => frame.isActive),
  });
  return { subjects, rooms, coaches, frames };
}
