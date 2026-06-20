import pool from '../db/pool.js'

export async function subscribe(req, res) {
  try {
    const { email } = req.body
    if (!email) {
      return res.status(400).json({ error: 'Email is required' })
    }

    const existing = await pool.query('SELECT id FROM newsletters WHERE email = $1', [email])
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email already subscribed' })
    }

    const result = await pool.query(
      'INSERT INTO newsletters (email) VALUES ($1) RETURNING id, email, created_at',
      [email]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to subscribe' })
  }
}
