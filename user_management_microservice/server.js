const express = require('express');
const app = express();
const cors = require('cors');
const port = 3000;

const authRoutes = require('./auth');
const cors = require('cors');

app.use(cors({
  origin: 'http://frontend:5173',  // << Όνομα του frontend service
  credentials: true,
}));



app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get('/', (req, res) => {
  res.send('✅ API is running');
});
app.use('/api', authRoutes);


app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
