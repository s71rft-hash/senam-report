// const _ = require("lodash");

const jsonResponse = require("../helpers/response.helper");
const smsUtils = require("../utils/sms.util");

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
  // * ثبت نام کاربر
  userRegistration: async (req, res) => {
    const { mobile, p1, p2, p3 } = req.body;

    const dataValidate = new Validator(
      { mobile, p1, p2, p3 },
      {
        mobile: "required|mobile",
        p1: "required",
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

    const data = await smsUtils.template.send("userRegistration", mobile, {
      p1,
      p2,
      p3,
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
