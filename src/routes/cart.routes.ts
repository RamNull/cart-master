import { Router, Request, Response, NextFunction } from 'express';
import { CartRepository } from '../repository/cart.repository';
import { AppError } from '../middleware/error.middleware';
import { validateCartCreate, validateCartItemCreate, validateUpdateQuantity } from '../utils/validation';

const router = Router();
const cartRepository = new CartRepository();

// POST /carts - Create a new cart
router.post('/carts', (req: Request, res: Response, next: NextFunction) => {
  try {
    validateCartCreate(req.body);
    const cart = cartRepository.createCart(req.body);
    res.status(201).json(cart);
  } catch (error) {
    next(error);
  }
});

// GET /carts/:cartId - Get cart by id
router.get('/carts/:cartId', (req: Request, res: Response, next: NextFunction) => {
  try {
    const cart = cartRepository.getCart(req.params.cartId);
    if (!cart) {
      throw new AppError(404, 'CART_NOT_FOUND', `Cart with id ${req.params.cartId} not found`);
    }
    res.status(200).json(cart);
  } catch (error) {
    next(error);
  }
});

// DELETE /carts/:cartId - Delete a cart
router.delete('/carts/:cartId', (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = cartRepository.deleteCart(req.params.cartId);
    if (!deleted) {
      throw new AppError(404, 'CART_NOT_FOUND', `Cart with id ${req.params.cartId} not found`);
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// POST /carts/:cartId/items - Add an item to a cart
router.post('/carts/:cartId/items', (req: Request, res: Response, next: NextFunction) => {
  try {
    validateCartItemCreate(req.body);
    const cart = cartRepository.addItem(req.params.cartId, req.body);
    if (!cart) {
      throw new AppError(404, 'CART_NOT_FOUND', `Cart with id ${req.params.cartId} not found`);
    }
    res.status(200).json(cart);
  } catch (error) {
    next(error);
  }
});

// PUT /carts/:cartId/items/:itemId - Update an item quantity
router.put('/carts/:cartId/items/:itemId', (req: Request, res: Response, next: NextFunction) => {
  try {
    validateUpdateQuantity(req.body);
    const cart = cartRepository.updateItem(req.params.cartId, req.params.itemId, req.body.quantity);
    if (!cart) {
      throw new AppError(404, 'NOT_FOUND', `Cart or item not found`);
    }
    res.status(200).json(cart);
  } catch (error) {
    next(error);
  }
});

// DELETE /carts/:cartId/items/:itemId - Remove an item from cart
router.delete('/carts/:cartId/items/:itemId', (req: Request, res: Response, next: NextFunction) => {
  try {
    const cart = cartRepository.removeItem(req.params.cartId, req.params.itemId);
    if (!cart) {
      throw new AppError(404, 'NOT_FOUND', `Cart or item not found`);
    }
    res.status(200).json(cart);
  } catch (error) {
    next(error);
  }
});

export default router;
