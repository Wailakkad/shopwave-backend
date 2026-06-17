import pool from '../db/pool.js'

export async function getCart(req, res) {
  try {
    const cartResult = await pool.query('SELECT id FROM cart WHERE user_id = $1', [req.user.id])
    if (cartResult.rows.length === 0) {
      return res.json({ id: null, items: [] })
    }
    const cartId = cartResult.rows[0].id
    const itemsResult = await pool.query(
      `SELECT ci.product_id, ci.quantity,
              p.name, p.price, p.image, p.category, p.description
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1
       ORDER BY ci.created_at`,
      [cartId]
    )
    res.json({
      id: cartId,
      items: itemsResult.rows.map(r => ({
        ...r,
        price: parseFloat(r.price),
        product_id: Number(r.product_id)
      }))
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to get cart' })
  }
}

export async function addToCart(req, res) {
  try {
    const { productId } = req.body
    if (!productId) {
      return res.status(400).json({ error: 'productId is required' })
    }

    await pool.query(
      'INSERT INTO cart (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING',
      [req.user.id]
    )
    const cartResult = await pool.query('SELECT id FROM cart WHERE user_id = $1', [req.user.id])
    const cartId = cartResult.rows[0].id

    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES ($1, $2, 1)
       ON CONFLICT (cart_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + 1`,
      [cartId, productId]
    )

    const itemsResult = await pool.query(
      `SELECT ci.product_id, ci.quantity,
              p.name, p.price, p.image, p.category, p.description
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1
       ORDER BY ci.created_at`,
      [cartId]
    )
    res.status(201).json({
      id: cartId,
      items: itemsResult.rows.map(r => ({
        ...r,
        price: parseFloat(r.price),
        product_id: Number(r.product_id)
      }))
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to add to cart' })
  }
}

export async function updateCartItem(req, res) {
  try {
    const { productId } = req.params
    const { quantity } = req.body

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' })
    }

    const cartResult = await pool.query('SELECT id FROM cart WHERE user_id = $1', [req.user.id])
    if (cartResult.rows.length === 0) {
      return res.status(404).json({ error: 'Cart not found' })
    }
    const cartId = cartResult.rows[0].id

    const result = await pool.query(
      'UPDATE cart_items SET quantity = $1 WHERE cart_id = $2 AND product_id = $3 RETURNING *',
      [quantity, cartId, productId]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found in cart' })
    }

    const itemsResult = await pool.query(
      `SELECT ci.product_id, ci.quantity,
              p.name, p.price, p.image, p.category, p.description
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1
       ORDER BY ci.created_at`,
      [cartId]
    )
    res.json({
      id: cartId,
      items: itemsResult.rows.map(r => ({
        ...r,
        price: parseFloat(r.price),
        product_id: Number(r.product_id)
      }))
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to update cart item' })
  }
}

export async function removeFromCart(req, res) {
  try {
    const { productId } = req.params
    const cartResult = await pool.query('SELECT id FROM cart WHERE user_id = $1', [req.user.id])
    if (cartResult.rows.length === 0) {
      return res.status(404).json({ error: 'Cart not found' })
    }
    const cartId = cartResult.rows[0].id

    await pool.query(
      'DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2',
      [cartId, productId]
    )

    const itemsResult = await pool.query(
      `SELECT ci.product_id, ci.quantity,
              p.name, p.price, p.image, p.category, p.description
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1
       ORDER BY ci.created_at`,
      [cartId]
    )
    res.json({
      id: cartId,
      items: itemsResult.rows.map(r => ({
        ...r,
        price: parseFloat(r.price),
        product_id: Number(r.product_id)
      }))
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to remove from cart' })
  }
}

export async function clearCart(req, res) {
  try {
    const cartResult = await pool.query('SELECT id FROM cart WHERE user_id = $1', [req.user.id])
    if (cartResult.rows.length > 0) {
      await pool.query('DELETE FROM cart_items WHERE cart_id = $1', [cartResult.rows[0].id])
    }
    res.json({ id: null, items: [] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to clear cart' })
  }
}
