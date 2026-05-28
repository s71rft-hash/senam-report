const axios = require("axios");

// --------- Sms Config Start --------- //
const {
  smsTimeOutApi,
  smsUrl,
  manualSmsSender,
  smsTemplates,
} = require("../../configs/sms.config");
// --------- Sms Config End --------- //

const kavenegarAxiosCfg = axios.create({
  baseURL: smsUrl,
  timeout: parseInt(smsTimeOutApi, 10) || 10,
});

const normalizationMobileNum = (mobNum) =>
  mobNum?.toString().match(/^(09|\+989|9)(\d{9})$/) &&
  [10, 11, 13].includes(mobNum?.toString().length)
    ? `09${mobNum?.toString().match(/\d{9}$/)[0]}`
    : null;

const kavenegar = async (input) => {
  try {
    const kavenegarResult = await kavenegarAxiosCfg.get(input.url, {
      params: input.params,
    });
    return {
      data: kavenegarResult.data,
      msg: "پیام با موفقیت ارسال شد",
      code: 200,
    };
  } catch (error) {
    return {
      data: null,
      msg:
        error.response?.data?.return?.message || "خطا در ارتباط با سرور پیامک",
      code: error.response?.status || 500,
    };
  }
};

module.exports = {
  template: {
    send: async (template, receptor, inputParams) => {
      if (
        !smsTemplates[template]?.name ||
        !normalizationMobileNum(receptor) ||
        typeof inputParams !== "object" ||
        !inputParams.p1
      )
        return {
          data: inputParams,
          msg: "ورودی های ارسالی جهت ارسال پیامک اشتباه است یا ممکن است قالب پیامک در تنظیمات تعریف نشده باشد.",
          code: 300,
        };
      const params = {
        type: "sms",
        template: smsTemplates[template].name,
        receptor: normalizationMobileNum(receptor),
      };

      params.token = encodeURIComponent(
        inputParams.p1.toString()?.split(" ")?.join("_") ?? " "
      );
      if (inputParams.p2)
        params.token2 = encodeURIComponent(
          inputParams.p2.toString()?.split(" ")?.join("_") ?? " "
        );
      if (inputParams.p3)
        params.token3 = encodeURIComponent(
          inputParams.p3.toString()?.split(" ")?.join("_") ?? " "
        );

      return smsTemplates[template].active
        ? kavenegar({
            url: "/verify/lookup.json",
            params,
          })
        : {
            data: null,
            msg: "این قالب اس ام اس انتخابی غیر فعال است",
            code: 200,
          };
    },
  },
  manual: {
    send: async (receptor, message) => {
      if (!manualSmsSender.active)
        return {
          data: null,
          msg: "پیام با موفقیت ارسال شد",
          code: 200,
        };

      return !normalizationMobileNum(receptor) || !message
        ? {
            data: null,
            msg: "پارامتر های ورودی برای ارسال پیامک الزامی می باشد",
            code: 300,
          }
        : kavenegar({
            url: "/sms/send.json",
            params: {
              receptor: normalizationMobileNum(receptor),
              message: encodeURI(message),
              type: "sms",
            },
          });
    },
  },
  status: {
    get: async (messageId) =>
      !messageId
        ? {
            data: null,
            msg: "پارامتر های ورودی برای ارسال پیامک الزامی می باشد",
            code: 300,
          }
        : kavenegar({
            url: "/sms/send.json",
            params: {
              messageId: Array.isArray(messageId)
                ? messageId.join()
                : parseInt(messageId, 10),
            },
          }),
  },
};
