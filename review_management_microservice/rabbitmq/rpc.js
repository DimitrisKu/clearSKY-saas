const amqp = require('amqplib');
const { v4: uuidv4 } = require('uuid');

let channel, connection, replyQueue;

async function init() {
  connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
  channel = await connection.createChannel();

  const q = await channel.assertQueue('', { exclusive: true });
  replyQueue = q.queue;

  console.log(' RabbitMQ RPC channel ready');
}

async function sendAndReceive(queue, message) {
  if (!channel || !replyQueue) await init();

  const correlationId = uuidv4();

  return new Promise((resolve) => {
    channel.consume(replyQueue, (msg) => {
      if (msg.properties.correlationId === correlationId) {
        const result = JSON.parse(msg.content.toString());
        resolve(result);
      }
    }, { noAck: true });

    channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), {
      correlationId,
      replyTo: replyQueue
    });
  });
}

module.exports = { sendAndReceive };
