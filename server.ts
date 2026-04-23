import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import cookieParser from "cookie-parser";
import { query } from "./src/lib/db.ts";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from 'uuid';

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  app.use(cookieParser());

  // Initialize DB columns if they don't exist
  try {
    await query("ALTER TABLE Equipment ADD COLUMN manufacturer VARCHAR(255) AFTER `condition`").catch(() => {});
    await query("ALTER TABLE Equipment ADD COLUMN modelNumber VARCHAR(255) AFTER manufacturer").catch(() => {});
  } catch (e) {
    // Columns might already exist
  }

  // --- API Routes ---

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
      const id = uuidv4();
      const hashedPassword = await bcrypt.hash(password, 10);
      const userRole = role || "BUYER";
      
      await query(
        "INSERT INTO User (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)",
        [id, name, email, hashedPassword, userRole]
      );
      
      const rows: any = await query("SELECT * FROM User WHERE id = ?", [id]);
      const user = rows[0];
      
      const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET);
      res.json({ user, token });
    } catch (error) {
      console.error(error);
      res.status(400).json({ error: "Email already exists or invalid data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    try {
      const rows: any = await query("SELECT * FROM User WHERE email = ?", [email]);
      const user = rows[0];
      
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET);
      res.json({ user, token });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Equipment Routes
  app.get("/api/equipment", async (req, res) => {
    const { category, location, minPrice, maxPrice, condition, search, sellerId, limit } = req.query;
    try {
      let sql = `
        SELECT e.*, c.name as categoryName, u.name as sellerName, u.email as sellerEmail 
        FROM Equipment e
        LEFT JOIN Category c ON e.categoryId = c.id
        LEFT JOIN User u ON e.sellerId = u.id
        WHERE e.status = 'APPROVED'
      `;
      const params: any[] = [];

      if (category) {
        sql += " AND e.categoryId = ?";
        params.push(category);
      }
      if (sellerId) {
        sql += " AND e.sellerId = ?";
        params.push(sellerId);
      }
      if (location) {
        sql += " AND e.location LIKE ?";
        params.push(`%${location}%`);
      }
      if (condition) {
        sql += " AND e.condition = ?";
        params.push(condition);
      }
      if (minPrice) {
        sql += " AND e.price >= ?";
        params.push(parseFloat(minPrice as string));
      }
      if (maxPrice) {
        sql += " AND e.price <= ?";
        params.push(parseFloat(maxPrice as string));
      }
      if (search) {
        sql += " AND (e.title LIKE ? OR e.description LIKE ? OR e.manufacturer LIKE ? OR e.modelNumber LIKE ?)";
        params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
      }

      sql += " ORDER BY e.createdAt DESC";
      
      if (limit) {
        sql += " LIMIT ?";
        params.push(parseInt(limit as string));
      }

      const rows: any = await query(sql, params);
      
      // Format response to match Prisma structure for frontend compatibility
      const equipment = rows.map((r: any) => ({
        ...r,
        category: { id: r.categoryId, name: r.categoryName },
        seller: { name: r.sellerName, email: r.sellerEmail }
      }));
      
      res.json(equipment);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to fetch equipment" });
    }
  });

  app.get("/api/equipment/:id", async (req, res) => {
    try {
      const sql = `
        SELECT e.*, c.name as categoryName, u.name as sellerName, u.email as sellerEmail 
        FROM Equipment e
        LEFT JOIN Category c ON e.categoryId = c.id
        LEFT JOIN User u ON e.sellerId = u.id
        WHERE e.id = ?
      `;
      const rows: any = await query(sql, [req.params.id]);
      const r = rows[0];
      
      if (!r) return res.status(404).json({ error: "Equipment not found" });

      const equipment = {
        ...r,
        category: { id: r.categoryId, name: r.categoryName },
        seller: { name: r.sellerName, email: r.sellerEmail }
      };
      
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch item" });
    }
  });

  // Protected Routes Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  app.post("/api/equipment", authenticate, async (req: any, res) => {
    if (req.user.role !== "SELLER" && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only sellers can add equipment" });
    }
    const { title, description, price, location, condition, manufacturer, modelNumber, categoryId, imageUrls } = req.body;
    try {
      const id = uuidv4();
      const status = "PENDING";
      const imgs = JSON.stringify(imageUrls || []);
      
      await query(
        "INSERT INTO Equipment (id, title, description, price, location, `condition`, manufacturer, modelNumber, status, imageUrls, sellerId, categoryId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [id, title, description, parseFloat(price), location, condition, manufacturer, modelNumber, status, imgs, req.user.userId, categoryId]
      );
      
      const rows: any = await query("SELECT * FROM Equipment WHERE id = ?", [id]);
      res.json(rows[0]);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to create listing" });
    }
  });

  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const rows = await query("SELECT * FROM Category");
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Orders/Inquiries
  app.post("/api/inquiries", authenticate, async (req: any, res) => {
    const { equipmentId, message } = req.body;
    try {
      const id = uuidv4();
      await query(
        "INSERT INTO Inquiry (id, equipmentId, buyerId, message) VALUES (?, ?, ?, ?)",
        [id, equipmentId, req.user.userId, message]
      );
      const rows: any = await query("SELECT * FROM Inquiry WHERE id = ?", [id]);
      res.json(rows[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to send inquiry" });
    }
  });

  // Service Requests (Public)
  app.post("/api/service-requests", async (req, res) => {
    const { name, contactNumber, equipmentType, description } = req.body;
    try {
      const id = uuidv4();
      await query(
        "INSERT INTO ServiceRequest (id, name, contactNumber, equipmentType, description) VALUES (?, ?, ?, ?, ?)",
        [id, name, contactNumber, equipmentType, description]
      );
      const rows: any = await query("SELECT * FROM ServiceRequest WHERE id = ?", [id]);
      res.json(rows[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to submit request" });
    }
  });

  // --- Saved Listings ---
  app.get("/api/saved-listings", authenticate, async (req: any, res) => {
    try {
      const sql = `
        SELECT e.*, c.name as categoryName, u.name as sellerName 
        FROM SavedListing sl
        JOIN Equipment e ON sl.equipmentId = e.id
        LEFT JOIN Category c ON e.categoryId = c.id
        LEFT JOIN User u ON e.sellerId = u.id
        WHERE sl.userId = ?
        ORDER BY sl.createdAt DESC
      `;
      const rows: any = await query(sql, [req.user.userId]);
      const equipment = rows.map((r: any) => ({
        ...r,
        category: { id: r.categoryId, name: r.categoryName },
        seller: { name: r.sellerName }
      }));
      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch saved listings" });
    }
  });

  app.post("/api/saved-listings", authenticate, async (req: any, res) => {
    const { equipmentId } = req.body;
    try {
      const id = uuidv4();
      await query(
        "INSERT INTO SavedListing (id, userId, equipmentId) VALUES (?, ?, ?)",
        [id, req.user.userId, equipmentId]
      );
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: "Listing already saved" });
    }
  });

  app.delete("/api/saved-listings/:id", authenticate, async (req: any, res) => {
    try {
      await query(
        "DELETE FROM SavedListing WHERE userId = ? AND equipmentId = ?",
        [req.user.userId, req.params.id]
      );
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to unsave" });
    }
  });

  // --- Reviews & Seller Profiles ---
  app.post("/api/reviews", authenticate, async (req: any, res) => {
    const { rating, comment, sellerId } = req.body;
    try {
      const id = uuidv4();
      await query(
        "INSERT INTO Review (id, rating, comment, buyerId, sellerId) VALUES (?, ?, ?, ?, ?)",
        [id, parseInt(rating), comment, req.user.userId, sellerId]
      );
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to submit review" });
    }
  });

  app.get("/api/sellers/:id", async (req, res) => {
    try {
      const userRows: any = await query(
        "SELECT id, name FROM User WHERE id = ?",
        [req.params.id]
      );
      const seller = userRows[0];

      if (!seller) return res.status(404).json({ error: "Seller not found" });

      const reviewRows: any = await query(
        `SELECT r.*, b.name as buyerName 
         FROM Review r 
         JOIN User b ON r.buyerId = b.id 
         WHERE r.sellerId = ? 
         ORDER BY r.createdAt DESC`,
        [req.params.id]
      );

      const reviews = reviewRows.map((r: any) => ({
        ...r,
        buyer: { name: r.buyerName }
      }));

      const avgRating = reviews.length > 0
        ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
        : 0;

      res.json({ ...seller, reviewsReceived: reviews, avgRating });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch seller profile" });
    }
  });

  // --- Recommendations ---
  app.get("/api/recommendations", async (req, res) => {
    const { categoryId, excludeId } = req.query;
    try {
      let sql = `
        SELECT e.*, c.name as categoryName 
        FROM Equipment e
        LEFT JOIN Category c ON e.categoryId = c.id
        WHERE e.status = 'APPROVED'
      `;
      const params: any[] = [];

      if (excludeId) {
        sql += " AND e.id != ?";
        params.push(excludeId);
      }
      if (categoryId) {
        sql += " AND e.categoryId = ?";
        params.push(categoryId);
      }

      sql += " ORDER BY e.createdAt DESC LIMIT 4";

      const rows: any = await query(sql, params);
      const equipment = rows.map((r: any) => ({
        ...r,
        category: { id: r.categoryId, name: r.categoryName }
      }));

      res.json(equipment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  // Admin Routes
  app.get("/api/admin/stats", authenticate, async (req: any, res) => {
    if (req.user.role !== "ADMIN") return res.status(403).json({ error: "Forbidden" });
    try {
      const uCount: any = await query("SELECT COUNT(*) as count FROM User");
      const eCount: any = await query("SELECT COUNT(*) as count FROM Equipment");
      const iCount: any = await query("SELECT COUNT(*) as count FROM Inquiry");
      const sCount: any = await query("SELECT COUNT(*) as count FROM ServiceRequest");
      
      const catStats: any = await query(
        "SELECT categoryId, COUNT(*) as count FROM Equipment GROUP BY categoryId"
      );

      res.json({
        totalUsers: uCount[0].count,
        totalListings: eCount[0].count,
        totalInquiries: iCount[0].count,
        totalServiceRequests: sCount[0].count,
        categoryStats: catStats,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/listings", authenticate, async (req: any, res) => {
    if (req.user.role !== "ADMIN") return res.status(403).json({ error: "Forbidden" });
    try {
      const sql = `
        SELECT e.*, c.name as categoryName, u.name as sellerName, u.email as sellerEmail 
        FROM Equipment e
        LEFT JOIN Category c ON e.categoryId = c.id
        LEFT JOIN User u ON e.sellerId = u.id
      `;
      const rows: any = await query(sql);
      const listings = rows.map((r: any) => ({
        ...r,
        category: { id: r.categoryId, name: r.categoryName },
        seller: { name: r.sellerName, email: r.sellerEmail }
      }));
      res.json(listings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch listings" });
    }
  });

  app.patch("/api/admin/listings/:id/status", authenticate, async (req: any, res) => {
    if (req.user.role !== "ADMIN") return res.status(403).json({ error: "Forbidden" });
    const { status } = req.body;
    try {
      await query(
        "UPDATE Equipment SET status = ? WHERE id = ?",
        [status, req.params.id]
      );
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update status" });
    }
  });

  // --- Vite / Frontend Setup ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
