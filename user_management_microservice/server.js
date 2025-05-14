const express = require('express');
const app = express();
const port = 3000;

const authRoutes = require('./auth');
require('dotenv').config(); // Load environment variables

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

app.use('/api', authRoutes);


app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
