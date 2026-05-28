const _ = require("lodash");

const policeModel = require("../models/trino/police.model");
const jsonResponse = require("../helpers/response.helper");
const miniUtils = require("../utils/mini.utils");
const {
  Validator,
  extend: validatorExtend,
  addCustomMessages: validatorAddCustomMessages,
} = require("node-input-validator");

validatorExtend("uuid", ({ value }) => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(value)) {
    return false;
  }
  return true;
});

validatorAddCustomMessages({
  uuid: "The :attribute field must be a valid UUID.",
});

module.exports = {
  // * گزارش بارگیری و سفر ماشین آلات
  trucksLoadsReport: async (req, res) => {
    const {
      orderBy = null,
      dateFrom = null,
      dateTo = null,
      firmKey = null,
      fromLoadingAmount = null,
      toLoadingAmount = null,
      plateNo = null,
      address = null,
      fromTruckCapacity = null,
      toTruckCapacity = null,
      chassisNo = null,
      orderType = "asc",
    } = req.query;
    const dataValidate = new Validator(
      {
        orderBy,
        orderType,
        dateFrom,
        dateTo,
        firmKey,
        fromLoadingAmount,
        toLoadingAmount,
        plateNo,
        address,
        fromTruckCapacity,
        toTruckCapacity,
        chassisNo,
      },
      {
        orderBy: "required|in:amount,date",
        orderType: "in:ASC,DESC,asc,desc",
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        firmKey: "numeric",
        fromLoadingAmount: "numeric",
        toLoadingAmount: "numeric",
        plateNo: "string|maxLength:10",
        address: "string|maxLength:100",
        fromTruckCapacity: "numeric",
        toTruckCapacity: "numeric",
        chassisNo: "string|maxLength:25",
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
      amount: {
        discharge_amount: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      date: { loading_date: ["desc", "DESC"].includes(orderType) ? -1 : 1 },
    };

    const trucksLoadsReport = await policeModel.trucksLoadsReport({
      orderBy: order[orderBy] || {
        loading_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      firmKey,
      fromLoadingAmount,
      toLoadingAmount,
      plateNo,
      address,
      fromTruckCapacity,
      toTruckCapacity,
      chassisNo,
    });

    return res.status(200).json(
      jsonResponse({
        data: trucksLoadsReport,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },
};
