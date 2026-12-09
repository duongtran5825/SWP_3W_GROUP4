/**
 * Khoi tao Express app: middleware toan cuc -> routes -> 404 -> error handler.
 * File nay KHONG listen; server.js moi listen (de test bang supertest).
 */
import { ERROR_CODES } from '@scms/shared';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import helmet from 'helmet';
import path from 'path';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { fileURLToPath } from 'url';
import { errorHandler, notFoundHandler } from './common/middlewares/error.middleware.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { HEALTH_PATH, SEPAY, TIME } from './constants/index.js';
import apiRouter from './routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JSON_BODY_LIMIT = '1mb';

// Load Swagger document from docs/tai-lieu-swagger/swagger.json
const swaggerPath = path.resolve(__dirname, '../../../docs/tai-lieu-swagger/swagger.json');
let swaggerDocument = {};
if (fs.existsSync(swaggerPath)) {
  try {
    swaggerDocument = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));
  } catch (err) {
    logger.error('Khong the doc swagger.json:', err);
  }
}

export const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.NODE_ENV === 'development') return callback(null, true);
      if (env.CORS_ORIGINS.includes(origin)) return callback(null, true);
      callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(express.urlencoded({ extended: true }));
app.use(
  pinoHttp({
    logger,
    autoLogging: { ignore: (req) => req.url.endsWith(HEALTH_PATH) },
  }),
);

// Serve Swagger UI
if (swaggerDocument.openapi) {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.use(`${env.API_PREFIX}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

app.use(
  rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MINUTES * TIME.MS_PER_MINUTE,
    limit: env.RATE_LIMIT_MAX,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: (req) =>
      req.path === `${env.API_PREFIX}${SEPAY.WEBHOOK_PATH}` || req.path.includes('/docs'),
    message: {
      success: false,
      code: ERROR_CODES.RATE_LIMITED,
      message: `Bạn thao tác quá nhanh. Vui lòng thử lại sau ${env.RATE_LIMIT_WINDOW_MINUTES} phút.`,
    },
  }),
);

app.use(env.API_PREFIX, apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);
