const pageModel = require("../models/trino/page.model");

const miniUtils = require("../utils/mini.utils");
const invoiceTemplate = require("../templates/invoice.html.template");

const {
  Validator,
  extend: validatorExtend,
  addCustomMessages: validatorAddCustomMessages,
} = require("node-input-validator");

module.exports = {
  // * مشاهده فاکتور خرید  کاربر به صورت اچ تی ام ال
  invoiceDetailsPage: async (req, res) => {
    const { orderBy = "id", orderType = "asc" } = req.query;
    const { firmName, billKey } = req.params;

    const dataValidate = new Validator(
      { orderBy, orderType, firmName, billKey },
      {
        orderBy: "in:number,amount,id",
        orderType: "in:ASC,DESC,asc,desc",
        firmName: "required|minLength:3|maxLength:30",
        billKey: "required|numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res
        .status(200)
        .type("html")
        .send("<html><body><h1>فاکتور مورد نظر یافت نشد!</h1></body></html>");
    }

    const order = {
      number: { sum_count_load: ["desc", "DESC"].includes(orderType) ? -1 : 1 },
      amount: {
        sum_discharge_amount: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      id: {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const invoiceDetails = await pageModel.userInvoiceDetails({
      orderBy: order[orderBy] || {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      billKey,
      firmName,
    });

    if (!invoiceDetails || !invoiceDetails?.[0]) {
      return res
        .status(200)
        .type("html")
        .send("<html><body><h1>فاکتور مورد نظر یافت نشد!</h1></body></html>");
    }

    return res.status(200).type("html").send(invoiceTemplate(invoiceDetails));
  },
};
