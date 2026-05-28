const _ = require("lodash");

const customerModel = require("../models/trino/customer.model");

const jsonResponse = require("../helpers/response.helper");
// const miniUtils = require("../utils/mini.utils");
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
  // * گزارش لیست کارخانه ها و مقدار بتن ریزی مشتری قرارداد و پیش فروش داشته است
  amountsCompaniesHavePreSale: async (req, res) => {
    const { nationalCode = "" } = req.user;
    const { orderBy, orderType = "asc" } = req.query;
    const dataValidate = new Validator(
      { orderBy, orderType },
      {
        orderBy: "required|in:number,amount,date",
        orderType: "in:ASC,DESC,asc,desc",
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
      number: { sum_count_load: ["desc", "DESC"].includes(orderType) ? -1 : 1 },
      amount: {
        sum_discharge_amount: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      date: {
        last_pre_sale_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const amountsCompaniesHavePreSale =
      await customerModel.amountsCompaniesHavePreSale({
        orderBy: order[orderBy] || {
          last_pre_sale_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
        },
        customerNationalCode: nationalCode,
      });

    return res.status(200).json(
      jsonResponse({
        data: amountsCompaniesHavePreSale,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش لیست پروژه ها و مقدار بتن ریزی مشتری که در یک کارخانه داشته است
  amountsProjectsHavePreSale: async (req, res) => {
    const { nationalCode = "" } = req.user;
    const { orderBy, orderType = "asc", firmKey = null } = req.query;
    const dataValidate = new Validator(
      { orderBy, orderType, firmKey },
      {
        firmKey: "required|numeric",
        orderBy: "required|in:number,amount,date",
        orderType: "in:ASC,DESC,asc,desc",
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
      number: { sum_count_load: ["desc", "DESC"].includes(orderType) ? -1 : 1 },
      amount: {
        sum_discharge_amount: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      date: {
        last_pre_sale_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const amountsProjectsHavePreSale =
      await customerModel.amountsProjectsHavePreSale({
        firmKey,
        orderBy: order[orderBy] || {
          last_pre_sale_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
        },
        customerNationalCode: nationalCode,
      });

    return res.status(200).json(
      jsonResponse({
        data: amountsProjectsHavePreSale,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش لیست سفارش ها و مقدار بتن ریزی مشتری که از یک کارخانه در یک پروژه داشته است
  amountsOrderRegHavePreSale: async (req, res) => {
    const { nationalCode = "" } = req.user;
    const {
      orderBy,
      orderType = "asc",
      firmKey = null,
      projectKey = "",
    } = req.query;
    const dataValidate = new Validator(
      { orderBy, orderType, firmKey, projectKey },
      {
        firmKey: "required|numeric",
        projectKey: "required|uuid",
        orderBy: "required|in:number,amount,date",
        orderType: "in:ASC,DESC,asc,desc",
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
      number: { sum_count_load: ["desc", "DESC"].includes(orderType) ? -1 : 1 },
      amount: {
        sum_discharge_amount: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      date: {
        last_pre_sale_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const amountsOrderRegHavePreSale =
      await customerModel.amountsOrderRegHavePreSale({
        firmKey,
        projectKey,
        orderBy: order[orderBy] || {
          last_pre_sale_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
        },
        customerNationalCode: nationalCode,
      });

    return res.status(200).json(
      jsonResponse({
        data: amountsOrderRegHavePreSale,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش لیست بارگیری ها و مقدار آن که مشتری از یک کارخانه در یک پروژه و از یک سفارش داشته است
  amountsLoadsHavePreSale: async (req, res) => {
    const { nationalCode = "" } = req.user;
    const {
      orderBy,
      orderType = "asc",
      firmKey = null,
      projectKey = "",
      orderRegKey = null,
    } = req.query;
    const dataValidate = new Validator(
      { orderBy, orderType, firmKey, projectKey, orderRegKey },
      {
        firmKey: "required|numeric",
        projectKey: "required|uuid",
        orderRegKey: "required|numeric",
        orderBy: "required|in:amount,date",
        orderType: "in:ASC,DESC,asc,desc",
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
      date: {
        discharge_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const amountsOrderRegHavePreSale =
      await customerModel.amountsLoadsHavePreSale({
        firmKey,
        projectKey,
        orderRegKey,
        orderBy: order[orderBy] || {
          last_pre_sale_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
        },
        customerNationalCode: nationalCode,
      });

    return res.status(200).json(
      jsonResponse({
        data: amountsOrderRegHavePreSale,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش تایید بتن ریزی توسط ناظر
  confirmationSupervisor: async (req, res) => {
    const { orderBy, orderRegKey, firmKey } = req.query;
    const { nationalCode = "" } = req.user;

    const dataValidate = new Validator(
      { orderBy, orderRegKey, firmKey },
      {
        firmKey: "required|numeric",
        orderBy: "required|in:date",
        orderRegKey: "required|numeric",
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
      date: { discharge_date: -1 },
    };

    const confirmationSupervisor = await customerModel.confirmationSupervisor({
      orderBy: order[orderBy] || { discharge_date: -1 },
      orderRegKey,
      firmKey,
      customerNationalCode: nationalCode,
    });

    return res.status(200).json(
      jsonResponse({
        data: confirmationSupervisor,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },
};
