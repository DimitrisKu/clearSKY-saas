const express = require('express');
const router = express.Router();
const authController = require('./authController');
const { authenticateUser } = require("./authMiddleware");



if (!authController.login ) {
    console.error("❌ Error: authController functions not found");
}

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/logout', authController.logout);




module.exports = router;