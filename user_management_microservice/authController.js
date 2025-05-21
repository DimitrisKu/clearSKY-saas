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
                role: user.user_role // καλό να μπει και αυτό εδώ για να αποφύγεις extra queries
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
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Missing username or password" });
    }

    try {
        const connection = await pool.getConnection();

        // Check if user already exists
        const existingUsers = await connection.query("SELECT * FROM users WHERE username = ?", [username]);
        if (existingUsers.length !== 0) {
            connection.release();
            return res.json({ error: "Account already exists! Please log in instead" });
        }

        const valid_username = await connection.query("SELECT * FROM valid_usernames WHERE username = ?", [username]);
        if (valid_username.length == 0) {
            connection.release();
            return res.json({ error: "Insert valid username" });
        }


        //ΕΔΩ ΠΡΕΠΕΙ ΝΑ ΕΛΕΓΧΕΤΑΙ Ο ΑΜ 
        const hash = crypto.createHash('sha256').update(password).digest('hex');

        const result = await connection.execute(
            "INSERT INTO users (username, password_hash) VALUES (?, ?);",
            [username, hash]
        );
        connection.release();

        const userId = result.insertId || 0; 

        const token = jwt.sign(
            { id: userId.id, username: userId.username },
            JWT_SECRET,
            { expiresIn: '1h' }
        );


        res.json({ message: "User registered successfully", token });


    } catch (err) {
        res.status(500).json({ error: err.message || "Unknown error" });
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