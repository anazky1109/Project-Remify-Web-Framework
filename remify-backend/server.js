const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const crypto = require("crypto");
const mysql = require("mysql2/promise");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ===== CONFIGURATION =====
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

// MySQL connection pool
let pool = null;
let dbConnected = false;

const initDatabase = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      user: process.env.DB_USERNAME || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_DATABASE || "remify",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    // Test connection
    const connection = await pool.getConnection();
    connection.release();
    dbConnected = true;
    console.log("✅ MySQL database connected");
    return true;
  } catch (err) {
    console.log("⚠️  MySQL connection failed, using fallback mode");
    console.log("   Create database with: mysql -u root -p < schema.sql");
    dbConnected = false;
    return false;
  }
};

// In-memory fallback data
const fallbackUsers = {
  demo: {
    id: 1,
    username: "demo",
    email: "demo@remify.com",
    password: hashPassword("demo123"),
    full_name: "Demo User",
  },
};

const fallbackEvents = [
  {
    id: 1,
    user_id: 1,
    title: "Study React",
    date: "2025-12-20",
    time: "14:00",
    priority: "high",
    description: "Learn React fundamentals",
    completed: false,
  },
  {
    id: 2,
    user_id: 1,
    title: "Project Meeting",
    date: "2025-12-22",
    time: "10:00",
    priority: "medium",
    description: "Team standup meeting",
    completed: false,
  },
];

let fallbackEventId = 3;

// ===== UTILITIES =====
function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

// Hash password (simple - in production use bcrypt)
function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Verify password
function verifyPassword(password, hash) {
  return hashPassword(password) === hash;
}

// ===== HEALTH CHECK =====
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Remify backend is running" });
});

// ===== AUTH ENDPOINTS =====

// POST /auth/register - Register new user
app.post("/auth/register", async (req, res) => {
  const { username, email, password, full_name } = req.body;

  try {
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Username, email, and password are required",
      });
    }

    if (dbConnected && pool) {
      // MySQL mode
      const connection = await pool.getConnection();

      // Check if user already exists
      const [existingUser] = await connection.query(
        "SELECT id FROM users WHERE username = ? OR email = ?",
        [username, email]
      );

      if (existingUser.length > 0) {
        connection.release();
        return res.status(409).json({
          success: false,
          message: "Username or email already exists",
        });
      }

      // Hash password and insert user
      const hashedPassword = hashPassword(password);
      const [result] = await connection.query(
        "INSERT INTO users (username, email, password, full_name) VALUES (?, ?, ?, ?)",
        [username, email, hashedPassword, full_name || username]
      );

      connection.release();

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        userId: result.insertId,
      });
    } else {
      // Fallback mode
      if (fallbackUsers[username]) {
        return res.status(409).json({
          success: false,
          message: "Username already exists",
        });
      }

      const newUserId = Math.max(...Object.values(fallbackUsers).map(u => u.id)) + 1;
      fallbackUsers[username] = {
        id: newUserId,
        username,
        email,
        password: hashPassword(password),
        full_name: full_name || username,
      };

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        userId: newUserId,
      });
    }
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: err.message,
    });
  }
});

// POST /auth/login - Login user
app.post("/auth/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    if (dbConnected && pool) {
      // MySQL mode
      const connection = await pool.getConnection();

      // Get user
      const [users] = await connection.query(
        "SELECT id, username, email, full_name, password FROM users WHERE username = ?",
        [username]
      );

      connection.release();

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: "Invalid username or password",
        });
      }

      const user = users[0];

      // Verify password
      if (!verifyPassword(password, user.password)) {
        return res.status(401).json({
          success: false,
          message: "Invalid username or password",
        });
      }

      // Generate token
      const token = generateToken();

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
        },
        message: "Login successful",
      });
    } else {
      // Fallback mode
      const user = fallbackUsers[username];

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid username or password",
        });
      }

      // Verify password
      if (!verifyPassword(password, user.password)) {
        return res.status(401).json({
          success: false,
          message: "Invalid username or password",
        });
      }

      // Generate token
      const token = generateToken();

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
        },
        message: "Login successful",
      });
    }
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: err.message,
    });
  }
});

// POST /auth/verify - Verify token
app.post("/auth/verify", (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ valid: false });
  }

  // Simple token validation (64-char hex string)
  const isValid = /^[a-f0-9]{64}$/.test(token);

  res.json({ valid: isValid });
});

// POST /auth/logout
app.post("/auth/logout", (req, res) => {
  res.json({ success: true, message: "Logout successful" });
});

// ===== EVENT ENDPOINTS =====

// GET all events for logged in user
app.get("/events", async (req, res) => {
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    if (dbConnected && pool) {
      // MySQL mode
      const connection = await pool.getConnection();
      const [events] = await connection.query(
        "SELECT * FROM events WHERE user_id = ? ORDER BY date DESC, time DESC",
        [userId]
      );
      connection.release();
      res.json(events);
    } else {
      // Fallback mode
      const userEvents = fallbackEvents.filter(e => e.user_id === parseInt(userId));
      res.json(userEvents);
    }
  } catch (err) {
    console.error("Get events error:", err);
    res.status(500).json({ error: "Failed to fetch events", message: err.message });
  }
});

// POST create event
app.post("/events", async (req, res) => {
  const { title, date, time, priority, description } = req.body;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    if (!title || !date) {
      return res.status(400).json({ error: "Title and date are required" });
    }

    if (dbConnected && pool) {
      // MySQL mode
      const connection = await pool.getConnection();
      const [result] = await connection.query(
        "INSERT INTO events (user_id, title, date, time, priority, description) VALUES (?, ?, ?, ?, ?, ?)",
        [userId, title, date, time || "00:00", priority || "medium", description || ""]
      );

      const [events] = await connection.query(
        "SELECT * FROM events WHERE id = ?",
        [result.insertId]
      );
      connection.release();

      res.status(201).json(events[0]);
    } else {
      // Fallback mode
      const newEvent = {
        id: fallbackEventId++,
        user_id: parseInt(userId),
        title,
        date,
        time: time || "00:00",
        priority: priority || "medium",
        description: description || "",
        completed: false,
      };
      fallbackEvents.push(newEvent);
      res.status(201).json(newEvent);
    }
  } catch (err) {
    console.error("Create event error:", err);
    res.status(500).json({
      error: "Failed to create event",
      message: err.message,
    });
  }
});

// PUT update event
app.put("/events/:id", async (req, res) => {
  const { id } = req.params;
  const { title, date, time, priority, description, completed } = req.body;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    if (dbConnected && pool) {
      // MySQL mode
      const connection = await pool.getConnection();

      // Verify ownership
      const [existing] = await connection.query(
        "SELECT id FROM events WHERE id = ? AND user_id = ?",
        [id, userId]
      );

      if (existing.length === 0) {
        connection.release();
        return res.status(404).json({ error: "Event not found" });
      }

      // Update event
      await connection.query(
        `UPDATE events SET 
          title = COALESCE(?, title),
          date = COALESCE(?, date),
          time = COALESCE(?, time),
          priority = COALESCE(?, priority),
          description = COALESCE(?, description),
          completed = COALESCE(?, completed)
        WHERE id = ? AND user_id = ?`,
        [title, date, time, priority, description, completed, id, userId]
      );

      const [updated] = await connection.query(
        "SELECT * FROM events WHERE id = ?",
        [id]
      );
      connection.release();

      res.json(updated[0]);
    } else {
      // Fallback mode
      const event = fallbackEvents.find(e => e.id === parseInt(id) && e.user_id === parseInt(userId));
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      event.title = title || event.title;
      event.date = date || event.date;
      event.time = time !== undefined ? time : event.time;
      event.priority = priority || event.priority;
      event.description = description !== undefined ? description : event.description;
      event.completed = completed !== undefined ? completed : event.completed;

      res.json(event);
    }
  } catch (err) {
    console.error("Update event error:", err);
    res.status(500).json({
      error: "Failed to update event",
      message: err.message,
    });
  }
});

// DELETE event
app.delete("/events/:id", async (req, res) => {
  const { id } = req.params;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    if (dbConnected && pool) {
      // MySQL mode
      const connection = await pool.getConnection();

      // Verify ownership
      const [existing] = await connection.query(
        "SELECT id FROM events WHERE id = ? AND user_id = ?",
        [id, userId]
      );

      if (existing.length === 0) {
        connection.release();
        return res.status(404).json({ error: "Event not found" });
      }

      // Delete event and its reminders
      await connection.query("DELETE FROM reminders WHERE event_id = ?", [id]);
      await connection.query("DELETE FROM events WHERE id = ?", [id]);
      connection.release();

      res.json({ success: true, message: "Event deleted" });
    } else {
      // Fallback mode
      const index = fallbackEvents.findIndex(e => e.id === parseInt(id) && e.user_id === parseInt(userId));
      if (index === -1) {
        return res.status(404).json({ error: "Event not found" });
      }
      fallbackEvents.splice(index, 1);
      res.json({ success: true, message: "Event deleted" });
    }
  } catch (err) {
    console.error("Delete event error:", err);
    res.status(500).json({
      error: "Failed to delete event",
      message: err.message,
    });
  }
});


// ===== STUDY PLAN ENDPOINTS =====

// GET all study plans for user
app.get("/study-plans", async (req, res) => {
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    const connection = await pool.getConnection();
    const [plans] = await connection.query(
      "SELECT * FROM study_plans WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    connection.release();

    res.json(plans);
  } catch (err) {
    console.error("Get study plans error:", err);
    res.status(500).json({
      error: "Failed to fetch study plans",
      message: err.message,
    });
  }
});

// POST create study plan
app.post("/study-plans", async (req, res) => {
  const { title, description, subject, duration_hours, start_date, end_date } = req.body;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.query(
      `INSERT INTO study_plans 
        (user_id, title, description, subject, duration_hours, start_date, end_date) 
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, title, description || "", subject || "", duration_hours || 0, start_date || null, end_date || null]
    );

    const [plans] = await connection.query(
      "SELECT * FROM study_plans WHERE id = ?",
      [result.insertId]
    );
    connection.release();

    res.status(201).json(plans[0]);
  } catch (err) {
    console.error("Create study plan error:", err);
    res.status(500).json({
      error: "Failed to create study plan",
      message: err.message,
    });
  }
});

// PUT update study plan
app.put("/study-plans/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, subject, duration_hours, progress, status, start_date, end_date } = req.body;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    const connection = await pool.getConnection();

    // Verify ownership
    const [existing] = await connection.query(
      "SELECT id FROM study_plans WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (existing.length === 0) {
      connection.release();
      return res.status(404).json({ error: "Study plan not found" });
    }

    // Update
    await connection.query(
      `UPDATE study_plans SET 
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        subject = COALESCE(?, subject),
        duration_hours = COALESCE(?, duration_hours),
        progress = COALESCE(?, progress),
        status = COALESCE(?, status),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date)
      WHERE id = ? AND user_id = ?`,
      [title, description, subject, duration_hours, progress, status, start_date, end_date, id, userId]
    );

    const [updated] = await connection.query(
      "SELECT * FROM study_plans WHERE id = ?",
      [id]
    );
    connection.release();

    res.json(updated[0]);
  } catch (err) {
    console.error("Update study plan error:", err);
    res.status(500).json({
      error: "Failed to update study plan",
      message: err.message,
    });
  }
});

// DELETE study plan
app.delete("/study-plans/:id", async (req, res) => {
  const { id } = req.params;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    const connection = await pool.getConnection();

    // Verify ownership
    const [existing] = await connection.query(
      "SELECT id FROM study_plans WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (existing.length === 0) {
      connection.release();
      return res.status(404).json({ error: "Study plan not found" });
    }

    // Delete and cascade
    await connection.query("DELETE FROM reminders WHERE study_plan_id = ?", [id]);
    await connection.query("DELETE FROM study_plans WHERE id = ?", [id]);
    connection.release();

    res.json({ success: true, message: "Study plan deleted" });
  } catch (err) {
    console.error("Delete study plan error:", err);
    res.status(500).json({
      error: "Failed to delete study plan",
      message: err.message,
    });
  }
});

// ===== REMINDERS ENDPOINTS =====

// GET all reminders for user
app.get("/reminders", async (req, res) => {
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    const connection = await pool.getConnection();
    const [reminders] = await connection.query(
      "SELECT * FROM reminders WHERE user_id = ? ORDER BY reminder_time DESC",
      [userId]
    );
    connection.release();

    res.json(reminders);
  } catch (err) {
    console.error("Get reminders error:", err);
    res.status(500).json({
      error: "Failed to fetch reminders",
      message: err.message,
    });
  }
});

// POST create reminder
app.post("/reminders", async (req, res) => {
  const { title, reminder_time, event_id, study_plan_id } = req.body;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    if (!title || !reminder_time) {
      return res.status(400).json({ error: "Title and reminder_time are required" });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.query(
      `INSERT INTO reminders (user_id, title, reminder_time, event_id, study_plan_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [userId, title, reminder_time, event_id || null, study_plan_id || null]
    );

    const [reminders] = await connection.query(
      "SELECT * FROM reminders WHERE id = ?",
      [result.insertId]
    );
    connection.release();

    res.status(201).json(reminders[0]);
  } catch (err) {
    console.error("Create reminder error:", err);
    res.status(500).json({
      error: "Failed to create reminder",
      message: err.message,
    });
  }
});

// PUT update reminder
app.put("/reminders/:id", async (req, res) => {
  const { id } = req.params;
  const { title, reminder_time, is_notified } = req.body;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    const connection = await pool.getConnection();

    // Verify ownership
    const [existing] = await connection.query(
      "SELECT id FROM reminders WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (existing.length === 0) {
      connection.release();
      return res.status(404).json({ error: "Reminder not found" });
    }

    // Update
    await connection.query(
      `UPDATE reminders SET 
        title = COALESCE(?, title),
        reminder_time = COALESCE(?, reminder_time),
        is_notified = COALESCE(?, is_notified)
      WHERE id = ? AND user_id = ?`,
      [title, reminder_time, is_notified, id, userId]
    );

    const [updated] = await connection.query(
      "SELECT * FROM reminders WHERE id = ?",
      [id]
    );
    connection.release();

    res.json(updated[0]);
  } catch (err) {
    console.error("Update reminder error:", err);
    res.status(500).json({
      error: "Failed to update reminder",
      message: err.message,
    });
  }
});

// DELETE reminder
app.delete("/reminders/:id", async (req, res) => {
  const { id } = req.params;
  const userId = req.headers["x-user-id"];

  try {
    if (!userId) {
      return res.status(401).json({ error: "User ID required" });
    }

    const connection = await pool.getConnection();

    // Verify ownership
    const [existing] = await connection.query(
      "SELECT id FROM reminders WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (existing.length === 0) {
      connection.release();
      return res.status(404).json({ error: "Reminder not found" });
    }

    await connection.query("DELETE FROM reminders WHERE id = ?", [id]);
    connection.release();

    res.json({ success: true, message: "Reminder deleted" });
  } catch (err) {
    console.error("Delete reminder error:", err);
    res.status(500).json({
      error: "Failed to delete reminder",
      message: err.message,
    });
  }
});

// ===== SERVER START =====
const PORT = process.env.PORT || 5000;

(async () => {
  // Try to initialize database
  await initDatabase();

  app.listen(PORT, () => {
    console.log(`✅ Remify backend running on http://localhost:${PORT}`);
    
    if (dbConnected) {
      console.log(`🗄️  Database: ${process.env.DB_DATABASE || "remify"} (MySQL)`);
    } else {
      console.log(`🗄️  Database: FALLBACK MODE (in-memory)`);
      console.log(`    Set up MySQL to persist data:`);
      console.log(`    mysql -u root -p < schema.sql`);
    }
    
    console.log(`📝 Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`\n📋 Demo credentials:`);
    console.log(`   Username: demo`);
    console.log(`   Password: demo123`);
  });
})();

