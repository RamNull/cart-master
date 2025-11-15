import { CartItemCreate } from '../models/cart.model';
import { AppError } from '../middleware/error.middleware';

export const validateCartCreate = (body: any) => {
  if (body.currency && typeof body.currency !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', 'Currency must be a string');
  }

  if (body.userId && typeof body.userId !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', 'UserId must be a string');
  }

  if (body.items) {
    if (!Array.isArray(body.items)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Items must be an array');
    }
    body.items.forEach((item: any, index: number) => {
      validateCartItemCreate(item, `items[${index}]`);
    });
  }
};

export const validateCartItemCreate = (item: any, prefix: string = 'item') => {
  if (!item.sku || typeof item.sku !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', `${prefix}.sku is required and must be a string`);
  }

  if (item.name !== undefined && typeof item.name !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', `${prefix}.name must be a string`);
  }

  if (typeof item.price !== 'number' || item.price < 0) {
    throw new AppError(400, 'VALIDATION_ERROR', `${prefix}.price is required and must be >= 0`);
  }

  if (typeof item.quantity !== 'number' || item.quantity < 1 || !Number.isInteger(item.quantity)) {
    throw new AppError(400, 'VALIDATION_ERROR', `${prefix}.quantity is required and must be an integer >= 1`);
  }
};

export const validateUpdateQuantity = (body: any) => {
  if (typeof body.quantity !== 'number' || body.quantity < 1 || !Number.isInteger(body.quantity)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'quantity is required and must be an integer >= 1');
  }
};
