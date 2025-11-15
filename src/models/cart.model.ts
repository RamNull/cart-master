export interface CartItem {
  id: string;
  sku: string;
  name?: string;
  price: number;
  quantity: number;
}

export interface CartItemCreate {
  sku: string;
  name?: string;
  price: number;
  quantity: number;
}

export interface Cart {
  id: string;
  userId?: string;
  currency: string;
  items: CartItem[];
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartCreate {
  userId?: string;
  currency?: string;
  items?: CartItemCreate[];
}

export interface ErrorResponse {
  code: string;
  message: string;
  details?: any;
}
