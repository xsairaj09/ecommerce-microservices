const { SQSClient, ReceiveMessageCommand, DeleteMessageCommand } = require('@aws-sdk/client-sqs');
const { sendOrderConfirmationEmail } = require('./sesClient');
require('dotenv').config();

const sqsClient = new SQSClient({ region: process.env.AWS_REGION });

const pollQueue = async () => {
  console.log('Polling SQS queue for messages...');

  while (true) {
    try {
      const receiveParams = {
        QueueUrl: process.env.SQS_QUEUE_URL,
        MaxNumberOfMessages: 10,
        WaitTimeSeconds: 20, // long polling
      };

      const command = new ReceiveMessageCommand(receiveParams);
      const response = await sqsClient.send(command);

      if (response.Messages && response.Messages.length > 0) {
        for (const message of response.Messages) {
          const orderData = JSON.parse(message.Body);
          console.log('Received order event:', orderData);

          // send email
          await sendOrderConfirmationEmail(orderData);

          // delete message from queue after processing
          const deleteCommand = new DeleteMessageCommand({
            QueueUrl: process.env.SQS_QUEUE_URL,
            ReceiptHandle: message.ReceiptHandle,
          });
          await sqsClient.send(deleteCommand);
          console.log(`Message ${message.MessageId} deleted from queue`);
        }
      }
    } catch (err) {
      console.error('Error processing SQS message:', err.message);
      await new Promise((r) => setTimeout(r, 5000)); // wait 5s before retry
    }
  }
};

module.exports = { pollQueue };