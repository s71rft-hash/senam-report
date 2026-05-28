const nodemailer = require("nodemailer");

const invoiceTemplate = require("../templates/invoice.template");

const {
  transporter: emailTransporterConfig,
} = require("../../configs/email.config");

const transporter = nodemailer.createTransport(emailTransporterConfig);

module.exports = {
  sendInvoice: async (email, data) => {

    const emailContent = {
      from: '"zima farda" <invoice@zimafarda.com>',
      to: email,
      subject: "فاکتور",
      text: "فاکتور",
      html: invoiceTemplate(data),
    };

    try {
      const data = await transporter.sendMail(emailContent);
      return {
        data,
        success: true,
        msg: "ایمیل ارسال شد",
      };
    } catch (error) {
      return {
        data: null,
        success: false,
        msg: error.message,
      };
    }
  },
};
