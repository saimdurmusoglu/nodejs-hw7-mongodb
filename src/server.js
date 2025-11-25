// src/server.js
import express from 'express';
import cors from 'cors';
import pino from 'pino';
import pinoHttp from 'pino-http';
import rootRouter from './routers/index.js';
import swaggerUi from 'swagger-ui-express';
import fs from 'node:fs';

import { errorHandler } from './middlewares/errorHandler.js';
import { notFoundHandler } from './middlewares/notFoundHandler.js';

const logger = pino();
const pinoMiddleware = pinoHttp({ logger });

export const setupServer = () => {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(cors());
  app.use(pinoMiddleware);
  
  app.use(express.json());

  try {
    const swaggerDoc = JSON.parse(fs.readFileSync('./docs/swagger.json', 'utf-8'));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
  } catch (err) {
    console.error('Swagger dokümantasyonu yüklenemedi:', err.message);
  }

  app.use(rootRouter);

  app.use(notFoundHandler);

  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};