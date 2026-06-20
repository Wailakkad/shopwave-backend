CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  image VARCHAR(500),
  category VARCHAR(100)
);

CREATE TABLE cart (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cart_items (
  id SERIAL PRIMARY KEY,
  cart_id INTEGER NOT NULL REFERENCES cart(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(cart_id, product_id)
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  total DECIMAL(10,2) NOT NULL,
  shipping_address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  notes TEXT,
  payment_method VARCHAR(50) NOT NULL DEFAULT 'cash_on_delivery',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  product_name VARCHAR(255) NOT NULL,
  product_price DECIMAL(10,2) NOT NULL,
  product_image VARCHAR(500),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE newsletters (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(product_id, user_id)
);

INSERT INTO products (name, price, description, image, category) VALUES
('Oversized Red Wool Coat', 890.00, 'Dramatic oversized silhouette in premium Italian wool. Structured shoulders, deep lapels, and a statement-making presence. The definitive outerwear piece of the season.', '/one.jpeg', 'Outerwear'),
('Shield Sunglasses', 290.00, 'Geometric red-tinted shield lens with matte acetate frame. Oversized wraparound silhouette inspired by the runway. UV400 protection.', '/two.jpeg', 'Accessories'),
('Structured Leather Tote', 650.00, 'Architectural silhouette in full-grain black leather. Rigid base, open top, interior zip pocket. Polished gold hardware. Fits A4 documents.', '/three.jpeg', 'Bags'),
('Tailored Wide-Leg Trousers', 380.00, 'High-rise wide-leg cut in fluid crepe fabric. Pressed center crease, side zip closure, minimal waistband. Available in black and ivory.', '/four.jpeg', 'Clothing'),
('Ribbed Turtleneck', 220.00, 'Fine-gauge ribbed knit in extra-fine merino wool. Slim fitted silhouette, elongated turtleneck, raw hem finish. A wardrobe essential.', '/five.jpeg', 'Clothing'),
('Leather Ankle Boots', 540.00, 'Sleek pointed-toe ankle boots in polished calfskin. Architectural block heel 6cm, inside zip closure, leather sole. Italian-made.', '/six.jpeg', 'Shoes'),
('Minimalist Leather Belt', 180.00, 'Ultra-slim 2cm belt in smooth black calfskin. Brushed gunmetal single-pin buckle. Hand-finished edges. Sizes 65-95cm.', '/seven.jpeg', 'Accessories'),
('Silk Slip Dress', 490.00, 'Bias-cut slip dress in pure 100% silk satin. Adjustable spaghetti straps, delicate lace trim at neckline and hem. Fluid and effortless.', '/eight.jpeg', 'Clothing');
