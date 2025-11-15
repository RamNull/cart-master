import { Request, Response, NextFunction } from 'express';
import { AppError, errorHandler } from '../../../src/middleware/error.middleware';

describe('Error Middleware', () => {
  describe('AppError', () => {
    it('should create an AppError with all properties', () => {
      const error = new AppError(404, 'NOT_FOUND', 'Resource not found', { resourceId: '123' });

      expect(error.statusCode).toBe(404);
      expect(error.code).toBe('NOT_FOUND');
      expect(error.message).toBe('Resource not found');
      expect(error.details).toEqual({ resourceId: '123' });
      expect(error.name).toBe('AppError');
    });

    it('should create an AppError without details', () => {
      const error = new AppError(400, 'BAD_REQUEST', 'Invalid input');

      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('BAD_REQUEST');
      expect(error.message).toBe('Invalid input');
      expect(error.details).toBeUndefined();
    });

    it('should be instance of Error', () => {
      const error = new AppError(500, 'ERROR', 'Something went wrong');
      expect(error instanceof Error).toBe(true);
    });
  });

  describe('errorHandler', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let mockNext: NextFunction;
    let jsonMock: jest.Mock;
    let statusMock: jest.Mock;

    beforeEach(() => {
      jsonMock = jest.fn();
      statusMock = jest.fn().mockReturnValue({ json: jsonMock });
      
      mockRequest = {};
      mockResponse = {
        status: statusMock
      };
      mockNext = jest.fn();

      // Suppress console.error during tests
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should handle AppError with proper status and response', () => {
      const error = new AppError(404, 'CART_NOT_FOUND', 'Cart not found');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        code: 'CART_NOT_FOUND',
        message: 'Cart not found',
        details: undefined
      });
    });

    it('should handle AppError with details', () => {
      const error = new AppError(400, 'VALIDATION_ERROR', 'Invalid quantity', { field: 'quantity', value: -1 });

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        code: 'VALIDATION_ERROR',
        message: 'Invalid quantity',
        details: { field: 'quantity', value: -1 }
      });
    });

    it('should handle unexpected errors with 500 status', () => {
      const error = new Error('Unexpected database error');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred'
      });
      expect(console.error).toHaveBeenCalledWith('Unexpected error:', error);
    });

    it('should handle TypeError as unexpected error', () => {
      const error = new TypeError('Cannot read property of undefined');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred'
      });
    });

    it('should handle RangeError as unexpected error', () => {
      const error = new RangeError('Array length invalid');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred'
      });
    });

    it('should not call next function', () => {
      const error = new AppError(404, 'NOT_FOUND', 'Not found');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});
