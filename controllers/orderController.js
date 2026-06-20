import pool from '../db/pool.js'

export async function createOrder(req, res) {
  try {
    const { shipping_address, city, phone, notes } = req.body
    if (!shipping_address || !city || !phone) {
      return res.status(400).json({ error: 'Shipping address, city, and phone are required' })
    }

    const cartResult = await pool.query('SELECT id FROM cart WHERE user_id = $1', [req.user.id])
    if (cartResult.rows.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' })
    }
    const cartId = cartResult.rows[0].id

    const itemsResult = await pool.query(
      `SELECT ci.product_id, ci.quantity,
              p.name, p.price, p.image
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1
       ORDER BY ci.created_at`,
      [cartId]
    )
    if (itemsResult.rows.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' })
    }

    const items = itemsResult.rows
    const total = items.reduce((sum, i) => sum + parseFloat(i.price) * i.quantity, 0)

    const orderResult = await pool.query(
      `INSERT INTO orders (user_id, total, shipping_address, city, phone, notes, payment_method)
       VALUES ($1, $2, $3, $4, $5, $6, 'cash_on_delivery')
       RETURNING *`,
      [req.user.id, total, shipping_address, city, phone, notes || null]
    )
    const order = orderResult.rows[0]

    for (const item of items) {
      await pool.query(
        `INSERT INTO order_items (order_id, product_id, product_name, product_price, product_image, quantity)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, item.product_id, item.name, item.price, item.image, item.quantity]
      )
    }

    await pool.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId])

    const orderItemsResult = await pool.query(
      'SELECT * FROM order_items WHERE order_id = $1 ORDER BY created_at',
      [order.id]
    )

    res.status(201).json({
      ...order,
      total: parseFloat(order.total),
      items: orderItemsResult.rows.map(i => ({
        ...i,
        product_price: parseFloat(i.product_price)
      }))
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to create order' })
  }
}

export async function getUserOrders(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, status, total, shipping_address, city, phone, payment_method, created_at
       FROM orders WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    )
    res.json(result.rows.map(r => ({ ...r, total: parseFloat(r.total) })))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch orders' })
  }
}

export async function getOrderById(req, res) {
  try {
    const { id } = req.params
    const orderResult = await pool.query(
      `SELECT * FROM orders WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    )
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' })
    }
    const order = orderResult.rows[0]

    const itemsResult = await pool.query(
      'SELECT * FROM order_items WHERE order_id = $1 ORDER BY created_at',
      [id]
    )

    res.json({
      ...order,
      total: parseFloat(order.total),
      items: itemsResult.rows.map(i => ({
        ...i,
        product_price: parseFloat(i.product_price)
      }))
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch order' })
  }
}
