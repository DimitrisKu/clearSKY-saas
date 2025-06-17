const express = require('express');
const cors = require('cors');
const { requestReview, replyToReview, acknowledgeReply,   getReviewById, getReplyByReviewId } = require('./reviewController');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const { sendAndReceive } = require('./rabbitmq/rpc');

// Optional: Warm up the RPC connection to RabbitMQ
sendAndReceive('__ping__', {}).catch(() => {
  console.warn('RabbitMQ will initialize on first use');
});


app.get('/', (req, res) => {
  res.send('Review microservice is running');
});

// Student submits a review request
app.post('/api/reviews', (req, res) => {
  if (!req.headers['x-user-id']) {
    return res.status(401).json({ error: 'Unauthorized: Missing user or institution headers' });
  }
  requestReview(req, res);
});

// Instructor replies to a review request
app.post('/api/reviews/reply', (req, res) => {
  if (!req.headers['x-user-id']) {
    return res.status(401).json({ error: 'Unauthorized: Missing instructor user ID' });
  }
  replyToReview(req, res);
});

// Student acknowledges the reply
app.post('/api/reviews/ack', (req, res) => {
  if (!req.headers['x-user-id']) {
    return res.status(401).json({ error: 'Unauthorized: Missing student user ID' });
  }
  acknowledgeReply(req, res);
});

app.get('/api/reviews/:id', (req, res) => {
  getReviewById(req, res);
});

app.get('/api/replies/:reviewId', (req, res) => {
  getReplyByReviewId(req, res);
});

// Instructor: Get all review requests for them
app.get('/api/reviews/instructor', (req, res) => {
  getInstructorReviewRequests(req, res);
});


app.listen(port, () => {
  console.log(`Review service running at http://localhost:${port}`);
});
