const amqp = require('amqplib');
const pool = require('../db.js'); // connection to that microservice’s DB

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';

async function startInstructorLookupConsumer() {
  const conn = await amqp.connect(RABBITMQ_URL);
  const channel = await conn.createChannel();

  await channel.assertQueue('lookup.instructor');

  console.log('Listening on lookup.instructor queue');

  channel.consume('lookup.instructor', async (msg) => {
    const { institution, course, period } = JSON.parse(msg.content.toString());

    // Query your DB for the correct instructor
    const result = await pool.query(
      `SELECT instructor_id FROM courses WHERE institution = ? AND course_name = ? AND exam_period = ?`,
      [institution, course, period]
    );

    const response = result[0] ? { instructor_id: result[0].instructor_id } : {};

    channel.sendToQueue(
      msg.properties.replyTo,
      Buffer.from(JSON.stringify(response)),
      { correlationId: msg.properties.correlationId }
    );
    channel.ack(msg);
  });
}

async function connectWithRetry(retries = 10, delay = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await amqp.connect(RABBITMQ_URL);
      const channel = await conn.createChannel();

      await channel.assertQueue('lookup.instructor');
      console.log('Listening on lookup.instructor queue');

      channel.consume('lookup.instructor', async (msg) => {
        const { institution, course, period } = JSON.parse(msg.content.toString());

        const result = await pool.query(
          `SELECT instructor_id FROM courses WHERE institution = ? AND course_name = ? AND exam_period = ?`,
          [institution, course, period]
        );

        const response = result[0] ? { instructor_id: result[0].instructor_id } : {};

        channel.sendToQueue(
          msg.properties.replyTo,
          Buffer.from(JSON.stringify(response)),
          { correlationId: msg.properties.correlationId }
        );
        channel.ack(msg);
      });

      break; // ✅ Success
    } catch (err) {
      console.error(`RabbitMQ connection failed (attempt ${attempt}): ${err.message}`);
      if (attempt === retries) throw err;
      await new Promise(res => setTimeout(res, delay));
    }
  }
}

module.exports = { startInstructorLookupConsumer: connectWithRetry };