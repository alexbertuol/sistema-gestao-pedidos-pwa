import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertOrderSchema, insertOrderItemSchema } from "@shared/schema";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";

const createOrderWithItemsSchema = z.object({
  order: insertOrderSchema,
  items: z.array(insertOrderItemSchema).min(1, "At least one item is required"),
});

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time synchronization
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws) => {
    clients.add(ws);
    console.log('Client connected to WebSocket');

    ws.on('close', () => {
      clients.delete(ws);
      console.log('Client disconnected from WebSocket');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  function broadcastToClients(message: any) {
    const data = JSON.stringify(message);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  // Get all orders
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Get order by ID
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error('Error fetching order:', error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  // Create new order
  app.post("/api/orders", async (req, res) => {
    try {
      const validationResult = createOrderWithItemsSchema.safeParse(req.body);
      if (!validationResult.success) {
        const validationError = fromZodError(validationResult.error);
        return res.status(400).json({ message: validationError.message });
      }

      const { order, items } = validationResult.data;
      
      // Calculate total value from items
      const totalValue = items.reduce((sum, item) => {
        const itemTotal = parseFloat(item.totalPrice);
        return sum + itemTotal;
      }, 0);

      const orderWithTotal = {
        ...order,
        totalValue: totalValue.toString(),
      };

      const newOrder = await storage.createOrder(orderWithTotal, items);
      
      // Broadcast to all connected clients
      broadcastToClients({
        type: 'ORDER_CREATED',
        data: newOrder,
      });

      res.status(201).json(newOrder);
    } catch (error) {
      console.error('Error creating order:', error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Update order
  app.patch("/api/orders/:id", async (req, res) => {
    try {
      const validationResult = insertOrderSchema.partial().safeParse(req.body);
      if (!validationResult.success) {
        const validationError = fromZodError(validationResult.error);
        return res.status(400).json({ message: validationError.message });
      }

      const updatedOrder = await storage.updateOrder(req.params.id, validationResult.data);
      
      // Broadcast to all connected clients
      broadcastToClients({
        type: 'ORDER_UPDATED',
        data: updatedOrder,
      });

      res.json(updatedOrder);
    } catch (error) {
      console.error('Error updating order:', error);
      res.status(500).json({ message: "Failed to update order" });
    }
  });

  // Delete order
  app.delete("/api/orders/:id", async (req, res) => {
    try {
      await storage.deleteOrder(req.params.id);
      
      // Broadcast to all connected clients
      broadcastToClients({
        type: 'ORDER_DELETED',
        data: { id: req.params.id },
      });

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting order:', error);
      res.status(500).json({ message: "Failed to delete order" });
    }
  });

  // Get reports by category
  app.get("/api/reports/category", async (req, res) => {
    try {
      const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
      const year = parseInt(req.query.year as string) || new Date().getFullYear();
      
      const reports = await storage.getReportsByCategory(month, year);
      res.json(reports);
    } catch (error) {
      console.error('Error generating reports:', error);
      res.status(500).json({ message: "Failed to generate reports" });
    }
  });

  // Get orders by date range
  app.get("/api/orders/range/:startDate/:endDate", async (req, res) => {
    try {
      const startDate = new Date(req.params.startDate);
      const endDate = new Date(req.params.endDate);
      
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }

      const orders = await storage.getOrdersByDateRange(startDate, endDate);
      res.json(orders);
    } catch (error) {
      console.error('Error fetching orders by date range:', error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Backup endpoint
  app.get("/api/backup", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      const backup = {
        timestamp: new Date().toISOString(),
        orders,
      };
      
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=backup-${new Date().toISOString().split('T')[0]}.json`);
      res.json(backup);
    } catch (error) {
      console.error('Error creating backup:', error);
      res.status(500).json({ message: "Failed to create backup" });
    }
  });

  return httpServer;
}
