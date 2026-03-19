const { SQSClient, SendMessageCommand } = require('@aws-sdk/client-sqs');
require('dotenv').config();

const sqsClient = new SQSClient({ region: process.env.AWS_REGION });

const sendOrderEvent = async (order) => {
  const params = {
    QueueUrl: process.env.SQS_QUEUE_URL,
    MessageBody: JSON.stringify({
      orderId: order.id,
      userId: order.user_id,
      totalAmount: order.total_amount,
      status: order.status,
      createdAt: order.created_at,
    }),
  };
  const command = new SendMessageCommand(params);
  await sqsClient.send(command);
  console.log('Order event sent to SQS');
};

module.exports = { sendOrderEvent };