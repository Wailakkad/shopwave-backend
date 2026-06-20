import { Router } from 'express'
import { createOrder, getUserOrders, getOrderById } from '../controllers/orderController.js'
import auth from '../middleware/authMiddleware.js'

const router = Router()

router.post('/', auth, createOrder)
router.get('/', auth, getUserOrders)
router.get('/:id', auth, getOrderById)

export default router
