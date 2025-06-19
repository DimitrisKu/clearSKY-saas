const express = require('express');
const decodeToken = require('./auth');
const cors = require('cors');
const dotenv = require('dotenv');
const { getCourseGradeDistribution, getPersonalStatistics } = require('./statisticsController');

dotenv.config();

const app = express();
const port = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/', (req, res) => {
  res.send('✅ Statistics microservice is running');
});

// Endpoint για course grade statistics
app.get('/statistics/course/:courseId', decodeToken, getCourseGradeDistribution);
app.get('/statistics/personal/:studentId', decodeToken, getPersonalStatistics);

// Start server
app.listen(port, () => {
  console.log(`📊 Statistics Service listening on port ${port}`);
});

