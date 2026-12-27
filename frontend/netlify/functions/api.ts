import serverless from 'serverless-http';
import { createApp } from '../../../backend/src/app.js';
import { connectDatabase } from '../../../backend/src/config/database.js';

const app = createApp();
const serverlessHandler = serverless(app);

let dbPromise: Promise<unknown> | null = null;

export const handler = async (event: unknown, context: unknown) => {
  if (!dbPromise) {
    dbPromise = connectDatabase().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  await dbPromise;
  return serverlessHandler(event as never, context as never);
};
