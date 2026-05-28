const laboratoryModel = require("../models/trino/laboratory.model");

const jsonResponse = require("../helpers/response.helper");
const miniUtils = require("../utils/mini.utils");

const {
  Validator,
  extend: validatorExtend,
  addCustomMessages: validatorAddCustomMessages,
} = require("node-input-validator");

validatorExtend("mobile", ({ value }) =>
  value?.toString().match(/^(09|\+989|9)(\d{9})$/) ? true : false
);

validatorAddCustomMessages({
  mobile: "The :attribute field must be a valid Mobile Num.",
});

module.exports = {
  // * گزارش سفارش های ثبت شده یک کارخانه در تاریخ مشخص
  orderRegReport: async (req, res) => {
    const {
      orderBy = "date",
      orderType = "desc",
      date = "",
      firmName = null,
    } = req.query;

    const dataValidate = new Validator(
      {
        orderBy,
        orderType,
        date,
        firmName,
      },
      {
        orderBy: "required|in:date",
        orderType: "required|in:ASC,DESC,asc,desc",
        date: "required|iso8601",
        firmName: "required|minLength:3|maxLength:30",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      date: {
        discharge_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const data = await laboratoryModel.orderRegReport({
      orderBy: order[orderBy] || {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dateFrom: miniUtils.beginOfDate(date),
      dateTo: miniUtils.endOfDate(date),
      firmName,
    });

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },
};
