import { z } from 'zod';
import { emailField, fullNameField, phoneField } from '../../common/validators/account-fields.js';

export const updateOwnProfileSchema = {
  body: z
    .object({
      fullName: fullNameField.optional(),
      email: emailField.optional(),
      phone: phoneField.nullable().optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, 'Cần ít nhất một trường cập nhật'),
};
