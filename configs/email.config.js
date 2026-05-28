require("dotenv").config();

module.exports = {
  transporter: {
    host: process.env.EMAIL_HOST || "mail.test.com",
    port: process.env.EMAIL_PORT || 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER || "",
      pass: process.env.EMAIL_PASSWORD || "",
    },
    // tls: {
    //   rejectUnauthorized: false,
    // },
    debug: false,
    logger: false,
  },
};
