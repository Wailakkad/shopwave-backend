import pool from '../db/pool.js'

export async function getProductReviews(req, res) {
  try {
    const { productId } = req.params
    const result = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at,
              u.name AS user_name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC`,
      [productId]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch reviews' })
  }
}

export async function createReview(req, res) {
  try {
    const { productId } = req.params
    const { rating, comment } = req.body

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' })
    }

    const existing = await pool.query(
      'SELECT id FROM reviews WHERE product_id = $1 AND user_id = $2',
      [productId, req.user.id]
    )
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'You have already reviewed this product' })
    }

    const result = await pool.query(
      `INSERT INTO reviews (product_id, user_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       RETURNING id, rating, comment, created_at`,
      [productId, req.user.id, rating, comment || null]
    )

    const userResult = await pool.query(
      'SELECT name FROM users WHERE id = $1',
      [req.user.id]
    )

    res.status(201).json({
      ...result.rows[0],
      user_name: userResult.rows[0].name
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to create review' })
  }
}
