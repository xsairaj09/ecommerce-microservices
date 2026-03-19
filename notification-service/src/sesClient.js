const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
require('dotenv').config();

const sesClient = new SESClient({ region: process.env.AWS_REGION });

const sendOrderConfirmationEmail = async (orderData) => {
  const params = {
    Source: process.env.SES_FROM_EMAIL,
    Destination: {
      ToAddresses: [orderData.userEmail || process.env.SES_FROM_EMAIL],
    },
    Message: {
      Subject: {
        Data: `Order Confirmation #${orderData.orderId}`,
      },
      Body: {
        Text: {
          Data: `
Hi there,

Your order has been placed successfully!

Order ID: ${orderData.orderId}
Total Amount: $${orderData.totalAmount}
Status: ${orderData.status}

Thank you for shopping with us!
          `,
        },
      },
    },
  };

  const command = new SendEmailCommand(params);
  await sesClient.send(command);
  console.log(`Email sent for order ${orderData.orderId}`);
};

module.exports = { sendOrderConfirmationEmail };