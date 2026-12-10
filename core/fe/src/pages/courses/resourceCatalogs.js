import { PERMISSIONS } from '@scms/shared';
import { CATALOG_RESOURCES } from '@/services/catalog.service';

export const RESOURCE_CATALOGS = [
  {
    resource: CATALOG_RESOURCES.SUBJECTS,
    singular: 'bộ môn',
    permissions: {
      create: PERMISSIONS.SUBJECT_CREATE,
      update: PERMISSIONS.SUBJECT_UPDATE,
      deactivate: PERMISSIONS.SUBJECT_DELETE,
    },
  },
  {
    resource: CATALOG_RESOURCES.ROOMS,
    singular: 'phòng',
    permissions: {
      create: PERMISSIONS.ROOM_CREATE,
      update: PERMISSIONS.ROOM_UPDATE,
      deactivate: PERMISSIONS.ROOM_DELETE,
    },
  },
];
