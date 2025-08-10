import { 
  orders, 
  orderItems, 
  type Order, 
  type InsertOrder, 
  type OrderItem, 
  type InsertOrderItem, 
  type OrderWithItems,
  type User,
  type InsertUser,
  users
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Order methods
  getOrders(): Promise<OrderWithItems[]>;
  getOrderById(id: string): Promise<OrderWithItems | undefined>;
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<OrderWithItems>;
  deleteOrder(id: string): Promise<void>;
  
  // Report methods
  getOrdersByDateRange(startDate: Date, endDate: Date): Promise<OrderWithItems[]>;
  getReportsByCategory(month: number, year: number): Promise<{
    category: string;
    totalOrders: number;
    totalRevenue: string;
    percentage: number;
  }[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getOrders(): Promise<OrderWithItems[]> {
    const ordersWithItems = await db.query.orders.findMany({
      with: {
        items: true,
      },
      orderBy: [desc(orders.createdAt)],
    });
    return ordersWithItems;
  }

  async getOrderById(id: string): Promise<OrderWithItems | undefined> {
    const orderWithItems = await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: {
        items: true,
      },
    });
    return orderWithItems;
  }

  async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems> {
    const result = await db.transaction(async (tx) => {
      const [newOrder] = await tx
        .insert(orders)
        .values({
          ...order,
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

    return result;
  }

  async updateOrder(id: string, orderUpdate: Partial<InsertOrder>): Promise<OrderWithItems> {
    const [updatedOrder] = await db
      .update(orders)
      .set({
        ...orderUpdate,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, id))
      .returning();

    const orderWithItems = await this.getOrderById(id);
    if (!orderWithItems) {
      throw new Error('Order not found after update');
    }

    return orderWithItems;
  }

  async deleteOrder(id: string): Promise<void> {
    await db.delete(orders).where(eq(orders.id, id));
  }

  async getOrdersByDateRange(startDate: Date, endDate: Date): Promise<OrderWithItems[]> {
    const ordersWithItems = await db.query.orders.findMany({
      where: and(
        gte(orders.createdAt, startDate),
        lte(orders.createdAt, endDate)
      ),
      with: {
        items: true,
      },
      orderBy: [desc(orders.createdAt)],
    });
    return ordersWithItems;
  }

  async getReportsByCategory(month: number, year: number): Promise<{
    category: string;
    totalOrders: number;
    totalRevenue: string;
    percentage: number;
  }[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const categoryStats = await db
      .select({
        category: orderItems.category,
        totalOrders: sql<number>`count(distinct ${orders.id})`.as('totalOrders'),
        totalRevenue: sql<string>`sum(${orderItems.totalPrice})`.as('totalRevenue'),
      })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(
        gte(orders.createdAt, startDate),
        lte(orders.createdAt, endDate)
      ))
      .groupBy(orderItems.category);

    const totalRevenue = categoryStats.reduce((sum, stat) => sum + parseFloat(stat.totalRevenue || '0'), 0);

    return categoryStats.map(stat => ({
      category: stat.category,
      totalOrders: stat.totalOrders,
      totalRevenue: stat.totalRevenue || '0',
      percentage: totalRevenue > 0 ? (parseFloat(stat.totalRevenue || '0') / totalRevenue) * 100 : 0,
    }));
  }
}

export const storage = new DatabaseStorage();
