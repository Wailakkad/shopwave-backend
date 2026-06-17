import { Router } from 'express'
import { getCart, addToCart, updateCartItem, removeFromCart, clearCart } from '../controllers/cartController.js'
import auth from '../middleware/authMiddleware.js'

const router = Router()

router.get('/', auth, getCart)
router.post('/items', auth, addToCart)
router.put('/items/:productId', auth, updateCartItem)
router.delete('/items/:productId', auth, removeFromCart)
router.delete('/', auth, clearCart)

export default router
