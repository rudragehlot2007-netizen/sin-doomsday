import serverless from 'serverless-http';
import { createApp } from '../../../backend/src/app.js';
import { connectDatabase } from '../../../backend/src/config/database.js';

const app = createApp();
const serverlessHandler = serverless(app);

let dbPromise: Promise<unknown> | null = null;

interface NetlifyEvent {
  path?: string;
  rawUrl?: string;
  [key: string]: unknown;
}

export const handler = async (event: NetlifyEvent, context: unknown) => {
  if (!dbPromise) {
    dbPromise = connectDatabase().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  await dbPromise;

  // Normalize Netlify Function path so Express routes (/api/*) always match
  const normalizedEvent: NetlifyEvent = { ...event };
  if (
    typeof normalizedEvent.path === 'string' &&
    normalizedEvent.path.startsWith('/.netlify/functions/api')
  ) {
    normalizedEvent.path =
      normalizedEvent.path.replace('/.netlify/functions/api', '/api') || '/api';
  }
  if (
    typeof normalizedEvent.rawUrl === 'string' &&
    normalizedEvent.rawUrl.includes('/.netlify/functions/api')
  ) {
    normalizedEvent.rawUrl = normalizedEvent.rawUrl.replace(
      '/.netlify/functions/api',
      '/api'
    );
  }

  return serverlessHandler(normalizedEvent as never, context as never);
};
