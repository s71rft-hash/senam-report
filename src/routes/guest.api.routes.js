const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/index.controller");

const router = Router();

// * -----------------------------------------------guest Reports--------------------------------------------------------

// * گزارش مصرف مواد اولیه امروز از تمام کارخانه ها (گزارش صفحه اصلی)
router.get(
  "/report/consume/raw-materials/today",
  wrapper(controllers.guest.consumeRawMaterialsToday)
);


// * گزارش آخرین پروژهای امروز در سامانه به همراه با نام کارخانه
router.get(
  "/report/companies/projects/today",
  wrapper(controllers.guest.todayCompaniesProjects)
);


// * نمایش اطلاعات پروژه با کد نوسازی
router.post(
  "/report/project/info",
  wrapper(controllers.guest.projectInfo)
);


module.exports = router;
