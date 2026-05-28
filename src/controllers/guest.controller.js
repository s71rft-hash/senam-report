const guestModel = require("../models/trino/guest.model");
const jsonResponse = require("../helpers/response.helper");
const miniUtils = require("../utils/mini.utils");

module.exports = {
  // * گزارش مصرف مواد اولیه امروز از تمام کارخانه ها (گزارش صفحه اصلی)
  consumeRawMaterialsToday: async (req, res) => {
    const newDate = new Date();

    newDate.setDate(newDate.getDate() - 1);
    newDate.setHours(0, 0, 0, 0);

    const today = newDate.toISOString();

    const data = await guestModel.consumeRawMaterials({
      dateFrom: miniUtils.beginOfDate(today),
    });

    return res.status(200).json(
      jsonResponse({
        data: data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * آخرین پروژه های امروز در سامانه به همراه با نام کارخانه
  todayCompaniesProjects: async (req, res) => {
    const newDate = new Date();

    newDate.setDate(newDate.getDate() - 1);
    newDate.setHours(0, 0, 0, 0);

    const today = newDate.toISOString();

    const data = await guestModel.companiesProjects({
      dateFrom: miniUtils.beginOfDate(today),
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

  // * نمایش اطلاعات پروژه با کد نوسازی
  projectInfo: async (req, res) => {
    const newDate = new Date();
    newDate.setHours(0, 0, 0, 0);

    const today = newDate.toISOString();

    const data = await guestModel.companiesProjects({
      dateFrom: miniUtils.beginOfDate(today),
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
