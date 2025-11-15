import { validateCartCreate, validateCartItemCreate, validateUpdateQuantity } from '../../../src/utils/validation';
import { AppError } from '../../../src/middleware/error.middleware';

describe('Validation Utils', () => {
  describe('validateCartCreate', () => {
    it('should accept empty body', () => {
      expect(() => validateCartCreate({})).not.toThrow();
    });

    it('should accept valid cart data with userId and currency', () => {
      const validData = {
        userId: 'user-123',
        currency: 'USD'
      };
      expect(() => validateCartCreate(validData)).not.toThrow();
    });

    it('should accept valid cart data with items', () => {
      const validData = {
        userId: 'user-123',
        currency: 'USD',
        items: [
          { sku: 'SKU-001', price: 1999, quantity: 2 },
          { sku: 'SKU-002', name: 'Product', price: 2999, quantity: 1 }
        ]
      };
      expect(() => validateCartCreate(validData)).not.toThrow();
    });

    it('should throw error for non-string currency', () => {
      const invalidData = { currency: 123 };
      expect(() => validateCartCreate(invalidData)).toThrow(AppError);
      expect(() => validateCartCreate(invalidData)).toThrow('Currency must be a string');
    });

    it('should throw error for non-string userId', () => {
      const invalidData = { userId: 123 };
      expect(() => validateCartCreate(invalidData)).toThrow(AppError);
      expect(() => validateCartCreate(invalidData)).toThrow('UserId must be a string');
    });

    it('should throw error for non-array items', () => {
      const invalidData = { items: 'not-an-array' };
      expect(() => validateCartCreate(invalidData)).toThrow(AppError);
      expect(() => validateCartCreate(invalidData)).toThrow('Items must be an array');
    });

    it('should throw error for invalid items in array', () => {
      const invalidData = {
        items: [
          { sku: 'SKU-001', price: 1000, quantity: 2 },
          { sku: 123, price: 1000, quantity: 1 } // Invalid SKU
        ]
      };
      expect(() => validateCartCreate(invalidData)).toThrow(AppError);
      expect(() => validateCartCreate(invalidData)).toThrow('items[1].sku is required and must be a string');
    });
  });

  describe('validateCartItemCreate', () => {
    it('should accept valid item data', () => {
      const validItem = {
        sku: 'SKU-001',
        name: 'Product Name',
        price: 1999,
        quantity: 2
      };
      expect(() => validateCartItemCreate(validItem)).not.toThrow();
    });

    it('should accept item without name (optional field)', () => {
      const validItem = {
        sku: 'SKU-001',
        price: 1999,
        quantity: 2
      };
      expect(() => validateCartItemCreate(validItem)).not.toThrow();
    });

    it('should accept price of 0', () => {
      const validItem = {
        sku: 'SKU-001',
        price: 0,
        quantity: 1
      };
      expect(() => validateCartItemCreate(validItem)).not.toThrow();
    });

    it('should throw error for missing sku', () => {
      const invalidItem = { price: 1000, quantity: 1 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.sku is required and must be a string');
    });

    it('should throw error for non-string sku', () => {
      const invalidItem = { sku: 123, price: 1000, quantity: 1 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.sku is required and must be a string');
    });

    it('should throw error for empty string sku', () => {
      const invalidItem = { sku: '', price: 1000, quantity: 1 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.sku is required and must be a string');
    });

    it('should throw error for non-string name when provided', () => {
      const invalidItem = { sku: 'SKU-001', name: 123, price: 1000, quantity: 1 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.name must be a string');
    });

    it('should throw error for missing price', () => {
      const invalidItem = { sku: 'SKU-001', quantity: 1 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.price is required and must be >= 0');
    });

    it('should throw error for non-number price', () => {
      const invalidItem = { sku: 'SKU-001', price: '1000', quantity: 1 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.price is required and must be >= 0');
    });

    it('should throw error for negative price', () => {
      const invalidItem = { sku: 'SKU-001', price: -100, quantity: 1 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.price is required and must be >= 0');
    });

    it('should throw error for missing quantity', () => {
      const invalidItem = { sku: 'SKU-001', price: 1000 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.quantity is required and must be an integer >= 1');
    });

    it('should throw error for non-number quantity', () => {
      const invalidItem = { sku: 'SKU-001', price: 1000, quantity: '2' };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.quantity is required and must be an integer >= 1');
    });

    it('should throw error for quantity less than 1', () => {
      const invalidItem = { sku: 'SKU-001', price: 1000, quantity: 0 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.quantity is required and must be an integer >= 1');
    });

    it('should throw error for negative quantity', () => {
      const invalidItem = { sku: 'SKU-001', price: 1000, quantity: -5 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.quantity is required and must be an integer >= 1');
    });

    it('should throw error for non-integer quantity', () => {
      const invalidItem = { sku: 'SKU-001', price: 1000, quantity: 2.5 };
      expect(() => validateCartItemCreate(invalidItem)).toThrow(AppError);
      expect(() => validateCartItemCreate(invalidItem)).toThrow('item.quantity is required and must be an integer >= 1');
    });

    it('should use custom prefix in error messages', () => {
      const invalidItem = { sku: 123, price: 1000, quantity: 1 };
      expect(() => validateCartItemCreate(invalidItem, 'customPrefix')).toThrow('customPrefix.sku is required and must be a string');
    });
  });

  describe('validateUpdateQuantity', () => {
    it('should accept valid quantity', () => {
      const validData = { quantity: 5 };
      expect(() => validateUpdateQuantity(validData)).not.toThrow();
    });

    it('should accept quantity of 1', () => {
      const validData = { quantity: 1 };
      expect(() => validateUpdateQuantity(validData)).not.toThrow();
    });

    it('should throw error for missing quantity', () => {
      const invalidData = {};
      expect(() => validateUpdateQuantity(invalidData)).toThrow(AppError);
      expect(() => validateUpdateQuantity(invalidData)).toThrow('quantity is required and must be an integer >= 1');
    });

    it('should throw error for non-number quantity', () => {
      const invalidData = { quantity: '5' };
      expect(() => validateUpdateQuantity(invalidData)).toThrow(AppError);
      expect(() => validateUpdateQuantity(invalidData)).toThrow('quantity is required and must be an integer >= 1');
    });

    it('should throw error for quantity less than 1', () => {
      const invalidData = { quantity: 0 };
      expect(() => validateUpdateQuantity(invalidData)).toThrow(AppError);
      expect(() => validateUpdateQuantity(invalidData)).toThrow('quantity is required and must be an integer >= 1');
    });

    it('should throw error for negative quantity', () => {
      const invalidData = { quantity: -3 };
      expect(() => validateUpdateQuantity(invalidData)).toThrow(AppError);
      expect(() => validateUpdateQuantity(invalidData)).toThrow('quantity is required and must be an integer >= 1');
    });

    it('should throw error for non-integer quantity', () => {
      const invalidData = { quantity: 3.7 };
      expect(() => validateUpdateQuantity(invalidData)).toThrow(AppError);
      expect(() => validateUpdateQuantity(invalidData)).toThrow('quantity is required and must be an integer >= 1');
    });
  });
});
