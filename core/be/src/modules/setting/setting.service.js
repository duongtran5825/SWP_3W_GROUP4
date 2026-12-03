import { SETTING_DEFINITIONS, SETTING_TYPES, getSettingValidationError } from '@scms/shared';
import { prisma } from '../../config/db.js';
import { ApiError } from '../../common/errors/api-error.js';
import { AUDIT_ACTIONS, ENTITIES } from '../../constants/index.js';

const parseSettingValue = (type, value) => {
  if (type === SETTING_TYPES.NUMBER) return Number(value);
  if (type === SETTING_TYPES.BOOLEAN) return value === 'true';
  if (type === SETTING_TYPES.JSON) return JSON.parse(value);
  return value;
};

/**
 *
 */
export async function getValue(key) {
  const definition = SETTING_DEFINITIONS.find((item) => item.key === key);
  if (!definition) return undefined;

  const setting = await prisma.systemSetting.findUnique({ where: { key } });
  return parseSettingValue(
    setting?.type ?? definition.type,
    setting?.value ?? definition.defaultValue,
  );
}

/**
 *
 */
export async function updateMany(items, actor) {
  if (!Array.isArray(items) || items.length === 0) {
    throw ApiError.badRequest('Danh sách cấu hình không được để trống');
  }

  if (new Set(items.map((i) => i.key)).size !== items.length) {
    throw ApiError.badRequest('Cấu hình bị lặp');
  }

  const keys = items.map((i) => i.key);
  const existingRows = await prisma.systemSetting.findMany({
    where: { key: { in: keys } },
  });

  for (const item of items) {
    const definition = SETTING_DEFINITIONS.find((def) => def.key === item.key);
    if (!definition) {
      throw ApiError.notFound('Không tìm thấy cấu hình');
    }
    const error = getSettingValidationError(definition, item.value);
    if (error) {
      throw ApiError.badRequest(error, [{ field: item.key, message: error }]);
    }
  }

  const beforeItems = [];
  const afterItems = [];

  return await prisma.$transaction(async (tx) => {
    const result = [];
    for (const item of items) {
      const existing = existingRows.find((r) => r.key === item.key);
      const definition = SETTING_DEFINITIONS.find((def) => def.key === item.key);
      const oldValue = existing?.value ?? definition?.defaultValue ?? '';

      beforeItems.push({ key: item.key, value: oldValue });
      afterItems.push({ key: item.key, value: item.value });

      const updated = await tx.systemSetting.update({
        where: { key: item.key },
        data: { value: item.value },
      });
      result.push(updated);
    }

    if (actor?.id) {
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: AUDIT_ACTIONS.UPDATE,
          entity: ENTITIES.SETTING,
          entityId: 'SYSTEM_SETTINGS',
          meta: {
            before: beforeItems,
            after: afterItems,
          },
        },
      });
    }

    return result;
  });
}

/** Lấy cấu hình đã lưu; khi chưa seed, dùng giá trị mặc định đã khai báo cho seed. */
export const settingService = Object.freeze({
  getValue,
  updateMany,
});

