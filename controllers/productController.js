import pool from '../db/pool.js'

function formatProduct(row) {
  return { ...row, price: parseFloat(row.price) }
}

export async function getAllProducts(req, res) {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY id')
    res.json(result.rows.map(formatProduct))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch products' })
  }
}

export async function getProductById(req, res) {
  try {
    const { id } = req.params
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' })
    }
    res.json(formatProduct(result.rows[0]))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch product' })
  }
}
