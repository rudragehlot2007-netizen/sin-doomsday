import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

export interface AppError extends Error {
  statusCode?: number;
  code?: number;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Handle MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate record conflict';
  }

  // Handle Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
  }

  if (statusCode === 500 && env.nodeEnv === 'production') {
    message = 'Internal server error';
  }

  if (env.nodeEnv !== 'test') {
    console.error(`[Error] ${statusCode} - ${err.message}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
