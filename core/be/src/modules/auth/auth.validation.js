import { z } from 'zod';
import {
  emailField,
  fullNameField,
  passwordField,
  phoneField,
} from '../../common/validators/account-fields.js';

export const registerSchema = {
  body: z.object({
    email: emailField,
    password: passwordField,
    fullName: fullNameField,
    phone: phoneField.optional(),
  }),
};
