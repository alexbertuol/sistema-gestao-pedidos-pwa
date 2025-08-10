const express = require('express');
const serverless = require('serverless-http');
const cors = require('cors');
const { Pool, neonConfig } = require('@neondatabase/serverless');
const { drizzle } = require('drizzle-orm/neon-serverless');
const { eq, desc } = require('drizzle-orm');
const ws = require('ws');

// Import schemas
const { 
  orders, 
  orderItems, 
  statusEnum, 
  originEnum, 
  categoryEnum 
} = require('../../shared/schema');

const app = express();

neonConfig.webSocketConstructor = ws;

// Database setup
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool });

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running on Netlify Functions' });
});

// Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const ordersWithItems = await db.query.orders.findMany({
      with: {
        items: true,
      },
      orderBy: [desc(orders.createdAt)],
    });
    res.json(ordersWithItems);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

// Create new order
app.post('/api/orders', async (req, res) => {
  try {
    const { order, items } = req.body;
    
    // Calculate total value from items
    const totalValue = items.reduce((sum, item) => {
      const itemTotal = parseFloat(item.totalPrice);
      return sum + itemTotal;
    }, 0);

    const orderWithTotal = {
      ...order,
      totalValue: totalValue.toString(),
    };

    const result = await db.transaction(async (tx) => {
      const [newOrder] = await tx
        .insert(orders)
        .values({
          ...orderWithTotal,
          updatedAt: new Date(),
        })
        .returning();

      const newItems = await tx
        .insert(orderItems)
        .values(
          items.map(item => ({
            ...item,
            orderId: newOrder.id,
          }))
        )
        .returning();

      return {
        ...newOrder,
        items: newItems,
      };
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: "Failed to create order" });
  }
});

// Update order
app.patch('/api/orders/:id', async (req, res) => {
  try {
    const [updatedOrder] = await db
      .update(orders)
      .set({
        ...req.body,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, req.params.id))
      .returning();

    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ message: "Failed to update order" });
  }
});

// Delete order
app.delete('/api/orders/:id', async (req, res) => {
  try {
    await db.delete(orders).where(eq(orders.id, req.params.id));
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ message: "Failed to delete order" });
  }
});

// Backup endpoint
app.get('/api/backup', async (req, res) => {
  try {
    const ordersData = await db.query.orders.findMany({
      with: {
        items: true,
      },
    });
    
    const backup = {
      timestamp: new Date().toISOString(),
      orders: ordersData,
    };
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=backup-${new Date().toISOString().split('T')[0]}.json`);
    res.json(backup);
  } catch (error) {
    console.error('Error creating backup:', error);
    res.status(500).json({ message: "Failed to create backup" });
  }
});

// Export the serverless function
module.exports.handler = serverless(app);