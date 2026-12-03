import { z } from 'zod';
import {
  emailField,
  fullNameField,
  passwordField,
  phoneField,
} from '../../common/validators/account-fields.js';

const loginIdentity = z.union([emailField, phoneField]);

export const loginSchema = {
  body: z.object({
    email: loginIdentity,
    password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
  }),
};

export const registerSchema = {
  body: z.object({
    email: emailField,
    password: passwordField,
    fullName: fullNameField,
    phone: phoneField.optional(),
  }),
};

export const changePasswordSchema = {
  body: z
    .object({
      currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
      password: passwordField,
    })
    .refine((data) => data.currentPassword !== data.password, {
      path: ['password'],
      message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
    }),
};

const passwordResetToken = z.string().regex(/^[a-f\d]{64}$/i, 'Liên kết đặt lại không hợp lệ');

export const passwordResetRequestSchema = {
  body: z.object({ email: emailField }),
};

export const passwordResetTokenSchema = {
  body: z.object({ token: passwordResetToken }),
};

export const passwordResetConfirmSchema = {
  body: z.object({ token: passwordResetToken, password: passwordField }),
};
