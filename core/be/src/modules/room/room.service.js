import { createCatalogService } from '../catalog/catalog.service.js';
export const roomService = createCatalogService('room');
/**
 *
 */
export const list = (query) =>
  roomService.list(query).then((res) => ({ items: res.data, meta: res.meta }));
