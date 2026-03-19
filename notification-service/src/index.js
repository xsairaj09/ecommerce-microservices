require('dotenv').config();
const { pollQueue } = require('./sqsConsumer');

console.log('Notification service starting...');
console.log('Listening to SQS queue:', process.env.SQS_QUEUE_URL);

pollQueue();