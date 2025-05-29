const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('./db');
const { connect } = require('http2');

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key";

async function login(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Missing username or password" });
    }

    try {
        const connection = await pool.getConnection();
        const results = await connection.execute("SELECT * FROM users WHERE username = ?", [username]);
        connection.release();

        if (results.length === 0) {
            return res.status(401).json({ error: "REGISTER" });
        }

        const user = results[0];

        // Hash the password using crypto's SHA256
        const hash = crypto.createHash('sha256').update(password).digest('hex');

        if (hash !== user.password_hash) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                username: user.username,
                role: user.user_role,
                institution: user.institution // καλό να μπει και αυτό εδώ για να αποφύγεις extra queries
            },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token, role: user.user_role });
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).json({ error: "Database error" });
    }
}




async function register(req, res) {
  const token = req.header("X-OBSERVATORY-AUTH");
  if (!token) return res.status(401).json({ error: "Unauthorized: Missing token" });

  let requester;
  try {
    requester = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  const { username, password, role, student_id } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ error: "Missing username, password, or role" });
  }

  // Role enforcement
  if (requester.role === 'institution') {
    if (!['student', 'instructor'].includes(role)) {
      return res.status(403).json({ error: "Institutions can only register students or instructors" });
    }
    if (role === 'student' && !student_id) {
      return res.status(400).json({ error: "Student ID required for student registration" });
    }
  } else {
    return res.status(403).json({ error: "Only institutions or admins can register users" });
  }

  try {
    const connection = await pool.getConnection();

    // Check if username already exists
    const existing = await connection.query("SELECT * FROM users WHERE username = ?", [username]);
    if (existing.length > 0) {
      connection.release();
      return res.status(409).json({ error: "Account already exists" });
    }



    const hash = crypto.createHash('sha256').update(password).digest('hex');

    // Construct user data based on role
    let query, params;
    if (role === 'student') {
      query = `INSERT INTO users (username, password_hash, user_role, student_id, institution) VALUES (?, ?, ?, ?, ?)`;
      params = [username, hash, role, student_id, requester.institution];
    } else if (role === 'instructor') {
      query = `INSERT INTO users (username, password_hash, user_role, institution) VALUES (?, ?, ?, ?)`;
      params = [username, hash, role, requester.institution];
    } 
    await connection.execute(query, params);
    connection.release();

    res.json({ message: `User '${username}' registered successfully as ${role}` });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || "Database error" });
  }
}



async function logout(req, res) {
    const token = req.header("X-OBSERVATORY-AUTH"); 
    if (!token) {
        return res.status(401).json({ error: "Missing token" }); 
    }

    let connection;

    try {
        // 🔹 Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 🔹 Connect to DB
        connection = await pool.getConnection();

        const results = await connection.execute(
            "SELECT * FROM blacklisted_tokens WHERE token = ? LIMIT 1",
            [token]
        );

        if (results.length > 0) {
            return res.status(401).json({ error: "Token is blacklisted. Please log in again." });
        }
    

        await connection.execute(
            "INSERT INTO blacklisted_tokens (token) VALUES (?)",
            [token]
        );

        res.sendStatus(200); 
    } catch (error) {
        console.error("JWT verification error:", error); // 👈 πρόσθεσε αυτό
        return res.status(401).json({ error: "Invalid or expired token" });
    } finally {
        // ✅ Always release connection if it was acquired
        if (connection) connection.release();
    }
}




module.exports = { login, register, logout };