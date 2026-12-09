import {
  SETTING_DEFINITIONS,
  SETTING_KEYS,
  SETTING_TYPES,
  getSettingValidationError,
} from '@scms/shared';
import { prisma } from '../../config/db.js';
import { ApiError } from '../../common/errors/api-error.js';
import { AUDIT_ACTIONS, ENTITIES, TIME } from '../../constants/index.js';

const DEFINITIONS = new Map(SETTING_DEFINITIONS.map((definition) => [definition.key, definition]));
const SEPAY_ACCOUNT_FIELDS = {
  bankCode: SETTING_KEYS.PAYMENT_BANK_CODE,
  accountNumber: SETTING_KEYS.PAYMENT_ACCOUNT_NUMBER,
  accountName: SETTING_KEYS.PAYMENT_ACCOUNT_NAME,
};
const SEPAY_ACCOUNT_KEYS = Object.values(SEPAY_ACCOUNT_FIELDS);

const parseSettingValue = (type, value) => {
  if (type === SETTING_TYPES.NUMBER) return Number(value);
  if (type === SETTING_TYPES.BOOLEAN) return value === 'true';
  if (type === SETTING_TYPES.JSON) return JSON.parse(value);
  return value;
};

/** Đọc cấu hình hiệu lực, dùng giá trị mặc định nếu chưa seed khóa. */
export async function getValue(key) {
  const definition = DEFINITIONS.get(key);
  if (!definition) return undefined;

  const setting = await prisma.systemSetting.findUnique({ where: { key } });
  return parseSettingValue(
    setting?.type ?? definition.type,
    setting?.value ?? definition.defaultValue,
  );
}

/** Đọc cùng một snapshot để mã ngân hàng, số và tên tài khoản luôn đồng bộ khi tạo QR. */
export async function getSepayReceivingAccount() {
  const rows = await prisma.systemSetting.findMany({
    where: { key: { in: SEPAY_ACCOUNT_KEYS } },
    select: { key: true, value: true },
  });
  const values = new Map(rows.map(({ key, value }) => [key, value]));
  return Object.fromEntries(
    Object.entries(SEPAY_ACCOUNT_FIELDS).map(([field, key]) => {
      const definition = DEFINITIONS.get(key);
      const value = (values.get(key) ?? definition.defaultValue).trim();
      return [
        field,
        getSettingValidationError(definition, value) ? definition.defaultValue : value,
      ];
    }),
  );
}

const settingDefaults = ({ key, type, label, description, group, defaultValue }) => ({
  key,
  type,
  label,
  description,
  group,
  value: defaultValue,
});

/** Giữ metadata ba trường SePay trên màn cấu hình kể cả khi DB chưa có bản ghi đã seed. */
export async function listGrouped() {
  const rows = await prisma.systemSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
  const storedKeys = new Set(rows.map(({ key }) => key));
  const missingAccountSettings = SEPAY_ACCOUNT_KEYS.filter((key) => !storedKeys.has(key)).map(
    (key) => settingDefaults(DEFINITIONS.get(key)),
  );
  const groups = new Map();
  for (const row of [...rows, ...missingAccountSettings]) {
    const definition = DEFINITIONS.get(row.key);
    if (!definition) continue;
    const items = groups.get(row.group) ?? [];
    items.push({ ...definition, ...row });
    groups.set(row.group, items);
  }
  return [...groups].map(([group, items]) => ({ group, timeZone: TIME.VIETNAM_ZONE, items }));
}

/** Kiểm tra và cập nhật cả lô trong một giao dịch cùng bản ghi audit. */
export async function updateMany(items, actor) {
  if (!Array.isArray(items) || items.length === 0) {
    throw ApiError.badRequest('Danh sách cấu hình không được để trống');
  }

  if (new Set(items.map((i) => i.key)).size !== items.length) {
    throw ApiError.badRequest('Cấu hình bị lặp');
  }

  const keys = items.map((i) => i.key);
  for (const item of items) {
    const definition = DEFINITIONS.get(item.key);
    if (!definition) {
      throw ApiError.notFound('Không tìm thấy cấu hình');
    }
    const error = getSettingValidationError(definition, item.value);
    if (error) {
      throw ApiError.badRequest(error, [{ field: item.key, message: error }]);
    }
  }

  return await prisma.$transaction(async (tx) => {
    const existing = await tx.systemSetting.findMany({ where: { key: { in: keys } } });
    const current = new Map(existing.map(({ key, value }) => [key, value]));
    const before = keys.map((key) => ({
      key,
      value: current.get(key) ?? DEFINITIONS.get(key).defaultValue,
    }));
    const result = [];
    for (const { key, value } of items) {
      const updated = SEPAY_ACCOUNT_KEYS.includes(key)
        ? await tx.systemSetting.upsert({
            where: { key },
            create: { ...settingDefaults(DEFINITIONS.get(key)), value },
            update: { value },
          })
        : await tx.systemSetting.update({ where: { key }, data: { value } });
      result.push(updated);
    }

    if (actor?.id) {
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: AUDIT_ACTIONS.UPDATE,
          entity: ENTITIES.SETTING,
          entityId: 'SYSTEM_SETTINGS',
          meta: { before, after: items.map(({ key, value }) => ({ key, value })) },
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
