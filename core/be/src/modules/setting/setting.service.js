import { SETTING_DEFINITIONS, SETTING_TYPES } from '@scms/shared';
import { prisma } from '../../config/db.js';

const parseSettingValue = (type, value) => {
  if (type === SETTING_TYPES.NUMBER) return Number(value);
  if (type === SETTING_TYPES.BOOLEAN) return value === 'true';
  if (type === SETTING_TYPES.JSON) return JSON.parse(value);
  return value;
};

/** Lấy cấu hình đã lưu; khi chưa seed, dùng giá trị mặc định đã khai báo cho seed. */
export const settingService = Object.freeze({
  async getValue(key) {
    const definition = SETTING_DEFINITIONS.find((item) => item.key === key);
    if (!definition) return undefined;

    const setting = await prisma.systemSetting.findUnique({ where: { key } });
    return parseSettingValue(
      setting?.type ?? definition.type,
      setting?.value ?? definition.defaultValue,
    );
  },
});
