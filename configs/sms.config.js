require("dotenv").config();

module.exports = {
  smsTemplates: {
    userRegistration: {
      name: "senaam-user-registration",
      active: true,
    },
    customerInvoice: {
      name: "senaam-invoice-customer",
      active: true,
    },

    customerNewPreSale: {
      name: "senaam-presale-new-customer",
      active: true,
    },

    customerOldPreSale: {
      name: "senaam-presale-old-customer",
      active: true,
    },

    customerRating: {
      name: "senaam-rating-customer",
      active: true,
    },
  },
  manualSmsSender: { active: true },
  smsUrl: process.env.KAVENEGAR_URL_SMS,
  smsTimeOutApi: 5000,
};
