const jwt = require("jsonwebtoken");
const { getConnection,dbConfig } = require("./db");

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key";



async function authenticateUser(req, res, next) {
    const token = req.header("X-OBSERVATORY-AUTH");

    if (!token) {
        return res.status(401).json({ error: "Unauthorized: Missing token" });
    }
     

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; 
        next();
    } catch (error) {
        return res.status(401).json({ error: "Unauthorized: Invalid token" });
    }
}


function requireAdmin(req, res, next) {
    if (req.user.username !== "admin") {
        return res.status(403).json({ error: "Forbidden: Admin access required" });
    }
    next();
}

module.exports = { authenticateUser, requireAdmin};