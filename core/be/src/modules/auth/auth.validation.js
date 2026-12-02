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
