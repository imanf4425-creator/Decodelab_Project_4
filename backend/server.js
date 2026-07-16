'use strict'
/**
 * Project 4 — Full Stack Integration
 *
 * Backend serves:
 *  1. Static frontend files (frontend/ folder)
 *  2. REST API endpoints consumed by the frontend via fetch()
 *
 * IPO Flow:
 *  User clicks button → fetch() sends request → Express processes → DB query → JSON response → DOM updates
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const express = require('express')
const cors    = require('cors')
const path    = require('path')
const pool    = require('./db')

const app  = express()
const PORT = process.env.PORT || 5000

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors())
app.use(express.json())

// Serve the frontend HTML/CSS/JS from the frontend/ folder
app.use(express.static(path.join(__dirname, '..', 'frontend')))

// ── API Routes ────────────────────────────────────────────────────────────────

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running', database: process.env.DB_NAME })
})

// GET /api/users — fetch all users from DB, returns JSON consumed by frontend
app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, created_at FROM users ORDER BY created_at DESC'
    )
    res.status(200).json({ success: true, count: result.rows.length, data: result.rows })
  } catch (err) {
    console.error('GET /api/users error:', err.message)
    res.status(500).json({ success: false, error: 'Failed to fetch users' })
  }
})

// POST /api/users — create user, called by frontend form submission
app.post('/api/users', async (req, res) => {
  const { name, email } = req.body || {}
  if (!name || !email)
    return res.status(400).json({ success: false, error: 'Name and email are required' })

  try {
    // Use a placeholder password hash (users created via frontend don't need auth here)
    const placeholderHash = '$2b$10$placeholderHashForProject4FrontendUserCreation123'
    const result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name.trim(), email.toLowerCase().trim(), placeholderHash]
    )
    res.status(201).json({ success: true, data: result.rows[0] })
  } catch (err) {
    if (err.code === '23505')
      return res.status(400).json({ success: false, error: 'Email already registered' })
    console.error('POST /api/users error:', err.message)
    res.status(500).json({ success: false, error: 'Failed to create user' })
  }
})

// DELETE /api/users/:id — delete user
app.delete('/api/users/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM users WHERE id=$1 RETURNING id',
      [req.params.id]
    )
    if (!result.rows.length)
      return res.status(404).json({ success: false, error: 'User not found' })
    res.status(200).json({ success: true, message: 'User deleted' })
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to delete user' })
  }
})

// PATCH /api/users/:id — update user (partial update)
app.patch('/api/users/:id', async (req, res) => {
  const { name, email } = req.body || {}
  if (!name && !email)
    return res.status(400).json({ success: false, error: 'Provide name or email to update' })
  try {
    const current = await pool.query('SELECT * FROM users WHERE id=$1', [req.params.id])
    if (!current.rows.length)
      return res.status(404).json({ success: false, error: 'User not found' })
    const u = current.rows[0]
    const result = await pool.query(
      `UPDATE users SET name=$1, email=$2 WHERE id=$3
       RETURNING id, name, email`,
      [name || u.name, email || u.email, req.params.id]
    )
    res.status(200).json({ success: true, data: result.rows[0] })
  } catch (err) {
    if (err.code === '23505')
      return res.status(400).json({ success: false, error: 'Email already exists' })
    res.status(500).json({ success: false, error: 'Failed to update user' })
  }
})

// PUT /api/users/:id — update user (full replace)
app.put('/api/users/:id', async (req, res) => {
  const { name, email } = req.body || {}
  if (!name || !email)
    return res.status(400).json({ success: false, error: 'Name and email are required' })
  try {
    const result = await pool.query(
      `UPDATE users SET name=$1, email=$2 WHERE id=$3
       RETURNING id, name, email, created_at`,
      [name.trim(), email.toLowerCase().trim(), req.params.id]
    )
    if (!result.rows.length)
      return res.status(404).json({ success: false, error: 'User not found' })
    res.status(200).json({ success: true, data: result.rows[0] })
  } catch (err) {
    if (err.code === '23505')
      return res.status(400).json({ success: false, error: 'Email already registered' })
    res.status(500).json({ success: false, error: 'Failed to update user' })
  }
})

// PUT /api/users/:id — update user
app.put('/api/users/:id', async (req, res) => {
  const { name, email } = req.body || {}
  if (!name || !email)
    return res.status(400).json({ success: false, error: 'Name and email are required' })
  try {
    const result = await pool.query(
      `UPDATE users SET name=$1, email=$2 WHERE id=$3
       RETURNING id, name, email, created_at`,
      [name.trim(), email.toLowerCase().trim(), req.params.id]
    )
    if (!result.rows.length)
      return res.status(404).json({ success: false, error: 'User not found' })
    res.status(200).json({ success: true, data: result.rows[0] })
  } catch (err) {
    if (err.code === '23505')
      return res.status(400).json({ success: false, error: 'Email already registered' })
    res.status(500).json({ success: false, error: 'Failed to update user' })
  }
})

// GET /api/products — fetch all products
app.get('/api/products', async (req, res) => {
  try {
    const { category } = req.query
    const q = category
      ? { text: 'SELECT * FROM products WHERE category=$1 ORDER BY name', values: [category] }
      : { text: 'SELECT * FROM products ORDER BY name' }
    const result = await pool.query(q)
    res.status(200).json({ success: true, count: result.rows.length, data: result.rows })
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch products' })
  }
})

// POST /api/products — create product
app.post('/api/products', async (req, res) => {
  const { name, price, category, description } = req.body || {}
  if (!name || price === undefined)
    return res.status(400).json({ success: false, error: 'Name and price are required' })
  if (typeof price !== 'number' || price < 0)
    return res.status(400).json({ success: false, error: 'Price must be a positive number' })

  try {
    const result = await pool.query(
      `INSERT INTO products (name, price, category, description)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [name.trim(), price, category || 'General', description || null]
    )
    res.status(201).json({ success: true, data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to create product' })
  }
})

// PATCH /api/products/:id — update product
app.patch('/api/products/:id', async (req, res) => {
  const { name, price, category, description } = req.body || {}
  try {
    const current = await pool.query('SELECT * FROM products WHERE id=$1', [req.params.id])
    if (!current.rows.length)
      return res.status(404).json({ success: false, error: 'Product not found' })
    const p = current.rows[0]
    const result = await pool.query(
      `UPDATE products SET name=$1, price=$2, category=$3, description=$4, updated_at=NOW()
       WHERE id=$5 RETURNING *`,
      [
        name        || p.name,
        price       !== undefined ? price : p.price,
        category    || p.category,
        description !== undefined ? description : p.description,
        req.params.id
      ]
    )
    res.status(200).json({ success: true, data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to update product' })
  }
})

// DELETE /api/products/:id
app.delete('/api/products/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM products WHERE id=$1 RETURNING id', [req.params.id])
    if (!result.rows.length)
      return res.status(404).json({ success: false, error: 'Product not found' })
    res.status(200).json({ success: true, message: 'Product deleted' })
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to delete product' })
  }
})

// PUT /api/products/:id — update product
app.put('/api/products/:id', async (req, res) => {
  const { name, price, category, description } = req.body || {}
  if (!name || price === undefined)
    return res.status(400).json({ success: false, error: 'Name and price are required' })
  try {
    const result = await pool.query(
      `UPDATE products SET name=$1, price=$2, category=$3, description=$4
       WHERE id=$5 RETURNING *`,
      [name.trim(), price, category || 'General', description || null, req.params.id]
    )
    if (!result.rows.length)
      return res.status(404).json({ success: false, error: 'Product not found' })
    res.status(200).json({ success: true, data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to update product' })
  }
})

// PUT /api/products/:id — update product
app.put('/api/products/:id', async (req, res) => {
  const { name, price, category, description } = req.body || {}
  if (!name || price === undefined)
    return res.status(400).json({ success: false, error: 'Name and price are required' })
  try {
    const result = await pool.query(
      `UPDATE products SET name=$1, price=$2, category=$3, description=$4
       WHERE id=$5 RETURNING *`,
      [name.trim(), price, category || 'General', description || null, req.params.id]
    )
    if (!result.rows.length)
      return res.status(404).json({ success: false, error: 'Product not found' })
    res.status(200).json({ success: true, data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to update product' })
  }
})

// 404 for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: `Cannot ${req.method} ${req.path}` })
})

// Serve frontend for any non-API route (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'))
})

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Project 4 running at http://localhost:${PORT}`)
  console.log(`📡 API: http://localhost:${PORT}/api/health`)
  console.log(`🖥  Frontend: http://localhost:${PORT}\n`)
})
