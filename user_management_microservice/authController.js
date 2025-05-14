const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { getConnection, dbConfig } = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key";

async function login(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Missing username or password" });
    }

    try {
        const connection = await getConnection();
        const [results] = await connection.execute("SELECT * FROM users WHERE username = ?", [username]);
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
            { id: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token });
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).json({ error: "Database error" });
    }
}



module.exports = { login };