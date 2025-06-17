const amqp = require('amqplib');
const pool = require('../db'); // connection to that microservice’s DB

async function startInstructorLookupConsumer() {
  const conn = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
  const channel = await conn.createChannel();

  await channel.assertQueue('lookup.instructor');

  console.log('Listening on lookup.instructor queue');

  channel.consume('lookup.instructor', async (msg) => {
    const { institution, course, period } = JSON.parse(msg.content.toString());

    // Query your DB for the correct instructor
    const result = await pool.query(
      `SELECT instructor_id FROM courses WHERE institution = ? AND course = ? AND period = ?`,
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

module.exports = { startInstructorLookupConsumer };
