import { Request, Response, NextFunction } from 'express';
import { ErrorResponse } from '../models/cart.model';

export class AppError extends Error {
  constructor(public statusCode: number, public code: string, message: string, public details?: any) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    const errorResponse: ErrorResponse = {
      code: err.code,
      message: err.message,
      details: err.details
    };
    return res.status(err.statusCode).json(errorResponse);
  }

  // Unexpected errors
  console.error('Unexpected error:', err);
  const errorResponse: ErrorResponse = {
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred'
  };
  res.status(500).json(errorResponse);
};
