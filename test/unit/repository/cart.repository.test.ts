import { CartRepository } from '../../../src/repository/cart.repository';
import { CartCreate, CartItemCreate } from '../../../src/models/cart.model';

describe('CartRepository', () => {
  let repository: CartRepository;

  beforeEach(() => {
    repository = new CartRepository();
  });

  describe('createCart', () => {
    it('should create an empty cart with default currency', () => {
      const cartData: CartCreate = {};
      const cart = repository.createCart(cartData);

      expect(cart.id).toBeDefined();
      expect(cart.currency).toBe('USD');
      expect(cart.items).toEqual([]);
      expect(cart.totalAmount).toBe(0);
      expect(cart.createdAt).toBeInstanceOf(Date);
      expect(cart.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a cart with userId and custom currency', () => {
      const cartData: CartCreate = {
        userId: 'user-123',
        currency: 'EUR'
      };
      const cart = repository.createCart(cartData);

      expect(cart.userId).toBe('user-123');
      expect(cart.currency).toBe('EUR');
    });

    it('should create a cart with initial items', () => {
      const cartData: CartCreate = {
        userId: 'user-123',
        currency: 'USD',
        items: [
          { sku: 'SKU-001', name: 'T-shirt', price: 1999, quantity: 2 },
          { sku: 'SKU-002', name: 'Jeans', price: 4999, quantity: 1 }
        ]
      };
      const cart = repository.createCart(cartData);

      expect(cart.items).toHaveLength(2);
      expect(cart.items[0].id).toBeDefined();
      expect(cart.items[0].sku).toBe('SKU-001');
      expect(cart.items[0].quantity).toBe(2);
      expect(cart.totalAmount).toBe(8997); // (1999 * 2) + (4999 * 1)
    });

    it('should calculate total amount correctly', () => {
      const cartData: CartCreate = {
        items: [
          { sku: 'SKU-001', price: 1000, quantity: 3 },
          { sku: 'SKU-002', price: 2000, quantity: 2 }
        ]
      };
      const cart = repository.createCart(cartData);

      expect(cart.totalAmount).toBe(7000); // (1000 * 3) + (2000 * 2)
    });
  });

  describe('getCart', () => {
    it('should retrieve an existing cart by id', () => {
      const created = repository.createCart({ userId: 'user-123' });
      const retrieved = repository.getCart(created.id);

      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(created.id);
      expect(retrieved?.userId).toBe('user-123');
    });

    it('should return undefined for non-existent cart', () => {
      const result = repository.getCart('non-existent-id');
      expect(result).toBeUndefined();
    });
  });

  describe('deleteCart', () => {
    it('should delete an existing cart', () => {
      const cart = repository.createCart({});
      const deleted = repository.deleteCart(cart.id);

      expect(deleted).toBe(true);
      expect(repository.getCart(cart.id)).toBeUndefined();
    });

    it('should return false when deleting non-existent cart', () => {
      const deleted = repository.deleteCart('non-existent-id');
      expect(deleted).toBe(false);
    });
  });

  describe('addItem', () => {
    it('should add a new item to cart', () => {
      const cart = repository.createCart({});
      const itemData: CartItemCreate = {
        sku: 'SKU-001',
        name: 'Product',
        price: 1999,
        quantity: 2
      };

      const updated = repository.addItem(cart.id, itemData);

      expect(updated).toBeDefined();
      expect(updated?.items).toHaveLength(1);
      expect(updated?.items[0].sku).toBe('SKU-001');
      expect(updated?.items[0].quantity).toBe(2);
      expect(updated?.totalAmount).toBe(3998);
    });

    it('should update quantity when adding existing SKU', () => {
      const cart = repository.createCart({
        items: [{ sku: 'SKU-001', price: 1000, quantity: 2 }]
      });

      const itemData: CartItemCreate = {
        sku: 'SKU-001',
        price: 1000,
        quantity: 3
      };

      const updated = repository.addItem(cart.id, itemData);

      expect(updated?.items).toHaveLength(1);
      expect(updated?.items[0].quantity).toBe(5); // 2 + 3
      expect(updated?.totalAmount).toBe(5000);
    });

    it('should update price when adding existing SKU', () => {
      const cart = repository.createCart({
        items: [{ sku: 'SKU-001', price: 1000, quantity: 2 }]
      });

      const itemData: CartItemCreate = {
        sku: 'SKU-001',
        price: 1500,
        quantity: 1
      };

      const updated = repository.addItem(cart.id, itemData);

      expect(updated?.items[0].price).toBe(1500);
      expect(updated?.items[0].quantity).toBe(3);
      expect(updated?.totalAmount).toBe(4500); // 1500 * 3
    });

    it('should return undefined for non-existent cart', () => {
      const itemData: CartItemCreate = {
        sku: 'SKU-001',
        price: 1000,
        quantity: 1
      };

      const result = repository.addItem('non-existent-id', itemData);
      expect(result).toBeUndefined();
    });

    it('should update updatedAt timestamp', (done) => {
      const cart = repository.createCart({});
      const originalUpdatedAt = cart.updatedAt;
      
      // Wait a bit to ensure timestamp difference
      setTimeout(() => {
        const itemData: CartItemCreate = {
          sku: 'SKU-001',
          price: 1000,
          quantity: 1
        };
        const updated = repository.addItem(cart.id, itemData);
        expect(updated?.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
        done();
      }, 10);
    });
  });

  describe('updateItem', () => {
    it('should update item quantity', () => {
      const cart = repository.createCart({
        items: [{ sku: 'SKU-001', price: 1000, quantity: 2 }]
      });
      const itemId = cart.items[0].id;

      const updated = repository.updateItem(cart.id, itemId, 5);

      expect(updated?.items[0].quantity).toBe(5);
      expect(updated?.totalAmount).toBe(5000);
    });

    it('should return undefined for non-existent cart', () => {
      const result = repository.updateItem('non-existent-cart', 'item-id', 5);
      expect(result).toBeUndefined();
    });

    it('should return undefined for non-existent item', () => {
      const cart = repository.createCart({});
      const result = repository.updateItem(cart.id, 'non-existent-item', 5);
      expect(result).toBeUndefined();
    });

    it('should recalculate total amount correctly', () => {
      const cart = repository.createCart({
        items: [
          { sku: 'SKU-001', price: 1000, quantity: 2 },
          { sku: 'SKU-002', price: 2000, quantity: 1 }
        ]
      });
      const itemId = cart.items[0].id;

      const updated = repository.updateItem(cart.id, itemId, 10);

      expect(updated?.totalAmount).toBe(12000); // (1000 * 10) + (2000 * 1)
    });
  });

  describe('removeItem', () => {
    it('should remove an item from cart', () => {
      const cart = repository.createCart({
        items: [
          { sku: 'SKU-001', price: 1000, quantity: 2 },
          { sku: 'SKU-002', price: 2000, quantity: 1 }
        ]
      });
      const itemId = cart.items[0].id;

      const updated = repository.removeItem(cart.id, itemId);

      expect(updated?.items).toHaveLength(1);
      expect(updated?.items[0].sku).toBe('SKU-002');
      expect(updated?.totalAmount).toBe(2000);
    });

    it('should return undefined for non-existent cart', () => {
      const result = repository.removeItem('non-existent-cart', 'item-id');
      expect(result).toBeUndefined();
    });

    it('should return undefined for non-existent item', () => {
      const cart = repository.createCart({
        items: [{ sku: 'SKU-001', price: 1000, quantity: 1 }]
      });

      const result = repository.removeItem(cart.id, 'non-existent-item');
      expect(result).toBeUndefined();
    });

    it('should update total amount after removal', () => {
      const cart = repository.createCart({
        items: [
          { sku: 'SKU-001', price: 1000, quantity: 2 },
          { sku: 'SKU-002', price: 2000, quantity: 1 },
          { sku: 'SKU-003', price: 500, quantity: 3 }
        ]
      });
      const itemId = cart.items[1].id; // Remove SKU-002

      const updated = repository.removeItem(cart.id, itemId);

      expect(updated?.totalAmount).toBe(3500); // (1000 * 2) + (500 * 3)
    });

    it('should handle removing all items', () => {
      const cart = repository.createCart({
        items: [{ sku: 'SKU-001', price: 1000, quantity: 1 }]
      });
      const itemId = cart.items[0].id;

      const updated = repository.removeItem(cart.id, itemId);

      expect(updated?.items).toHaveLength(0);
      expect(updated?.totalAmount).toBe(0);
    });
  });
});
