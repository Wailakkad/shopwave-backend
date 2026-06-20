import { Router } from 'express'
import { getProductReviews, createReview } from '../controllers/reviewController.js'
import auth from '../middleware/authMiddleware.js'

const router = Router()

router.get('/:productId', getProductReviews)
router.post('/:productId', auth, createReview)

export default router
