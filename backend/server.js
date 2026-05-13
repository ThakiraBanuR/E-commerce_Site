// server.js
const http = require('http');
const { MongoClient, ObjectId } = require('mongodb');

const url = 'mongodb://127.0.0.1:27017';
const dbName = 'ecoMarketplace';

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // --- GET /test ---
  if (req.url === '/test' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Server is working!' }));
  }
  // --- POST /add-product ---
  else if (req.url === '/add-product' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const product = JSON.parse(body);
        const client = new MongoClient(url);
        await client.connect();
        const db = client.db(dbName);
        await db.collection('products').insertOne(product);
        client.close();
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Product added successfully!' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }

  // --- GET /products ---
  else if (req.url === '/products' && req.method === 'GET') {
    try {
      const client = new MongoClient(url);
      await client.connect();
      const db = client.db(dbName);
      const products = await db.collection('products').find().toArray();
      client.close();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(products));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  }

  // --- Cart routes ---
  else if (req.url === '/add-to-cart' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { productId } = JSON.parse(body);
        const client = new MongoClient(url);
        await client.connect();
        const db = client.db(dbName);
        const product = await db.collection('products').findOne({ _id: new ObjectId(productId) });
        if (!product) throw new Error('Product not found');
        await db.collection('cart').insertOne(product);
        client.close();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Product added to cart!' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }

  else if (req.url === '/cart' && req.method === 'GET') {
    try {
      const client = new MongoClient(url);
      await client.connect();
      const db = client.db(dbName);
      const cartItems = await db.collection('cart').find().toArray();
      client.close();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(cartItems));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  }

  else if (req.url === '/remove-from-cart' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { productId } = JSON.parse(body);
        const client = new MongoClient(url);
        await client.connect();
        const db = client.db(dbName);
        await db.collection('cart').deleteOne({ _id: new ObjectId(productId) });
        client.close();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Product removed from cart' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }

  // --- Wishlist routes ---
  else if (req.url === '/add-to-wishlist' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { productId } = JSON.parse(body);
        const client = new MongoClient(url);
        await client.connect();
        const db = client.db(dbName);
        const product = await db.collection('products').findOne({ _id: new ObjectId(productId) });
        if (!product) throw new Error('Product not found');
        await db.collection('wishlist').insertOne(product);
        client.close();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Product added to wishlist!' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }

  else if (req.url === '/wishlist' && req.method === 'GET') {
    try {
      const client = new MongoClient(url);
      await client.connect();
      const db = client.db(dbName);
      const items = await db.collection('wishlist').find().toArray();
      client.close();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(items));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  }

  else if (req.url === '/remove-from-wishlist' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', async () => {
      try {
        const { productId } = JSON.parse(body);
        const client = new MongoClient(url);
        await client.connect();
        const db = client.db(dbName);
        await db.collection('wishlist').deleteOne({ _id: new ObjectId(productId) });
        client.close();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Product removed from wishlist' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }

  // --- 404 fallback ---
  else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(5000, () => {
  console.log('Server running at http://localhost:5000');
});