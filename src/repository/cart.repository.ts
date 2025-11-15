import { v4 as uuidv4 } from 'uuid';
import { Cart, CartCreate, CartItem, CartItemCreate } from '../models/cart.model';

export class CartRepository {
  private carts: Map<string, Cart> = new Map();

  createCart(cartData: CartCreate): Cart {
    const cartId = uuidv4();
    const now = new Date();
    
    const items: CartItem[] = (cartData.items || []).map(item => ({
      id: uuidv4(),
      sku: item.sku,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

    const totalAmount = this.calculateTotal(items);

    const cart: Cart = {
      id: cartId,
      userId: cartData.userId,
      currency: cartData.currency || 'USD',
      items,
      totalAmount,
      createdAt: now,
      updatedAt: now
    };

    this.carts.set(cartId, cart);
    return cart;
  }

  getCart(cartId: string): Cart | undefined {
    return this.carts.get(cartId);
  }

  deleteCart(cartId: string): boolean {
    return this.carts.delete(cartId);
  }

  addItem(cartId: string, itemData: CartItemCreate): Cart | undefined {
    const cart = this.carts.get(cartId);
    if (!cart) return undefined;

    // Check if item with same SKU exists, if so update quantity
    const existingItem = cart.items.find(item => item.sku === itemData.sku);
    
    if (existingItem) {
      existingItem.quantity += itemData.quantity;
      existingItem.price = itemData.price; // Update price
      if (itemData.name) existingItem.name = itemData.name;
    } else {
      const newItem: CartItem = {
        id: uuidv4(),
        sku: itemData.sku,
        name: itemData.name,
        price: itemData.price,
        quantity: itemData.quantity
      };
      cart.items.push(newItem);
    }

    cart.totalAmount = this.calculateTotal(cart.items);
    cart.updatedAt = new Date();
    
    return cart;
  }

  updateItem(cartId: string, itemId: string, quantity: number): Cart | undefined {
    const cart = this.carts.get(cartId);
    if (!cart) return undefined;

    const item = cart.items.find(i => i.id === itemId);
    if (!item) return undefined;

    item.quantity = quantity;
    cart.totalAmount = this.calculateTotal(cart.items);
    cart.updatedAt = new Date();

    return cart;
  }

  removeItem(cartId: string, itemId: string): Cart | undefined {
    const cart = this.carts.get(cartId);
    if (!cart) return undefined;

    const itemIndex = cart.items.findIndex(i => i.id === itemId);
    if (itemIndex === -1) return undefined;

    cart.items.splice(itemIndex, 1);
    cart.totalAmount = this.calculateTotal(cart.items);
    cart.updatedAt = new Date();

    return cart;
  }

  private calculateTotal(items: CartItem[]): number {
    return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }
}
