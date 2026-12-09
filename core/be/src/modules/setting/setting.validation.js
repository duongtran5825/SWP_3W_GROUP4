import { z } from 'zod';

export const updateSettingsSchema = {
  body: z.object({
    items: z
      .array(
        z.object({
          key: z.string().trim().min(1, 'Khóa cấu hình không được để trống'),
          value: z.string(),
        }),
      )
      .min(1, 'Cần ít nhất một cấu hình'),
  }),
};
