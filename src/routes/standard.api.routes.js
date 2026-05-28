const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/index.controller");
const { standardAccess } = require("../middlewares/accessControl.middleware");

const router = Router();

// validate token
router.use(wrapper(standardAccess));

// * -----------------------------------------------standard Reports--------------------------------------------------------

// * گزارش سرجمع تولید بر اساس کارخانه در تاریخ مشخص
router.get(
  "/report/produce/sum-companies",
  wrapper(controllers.standard.sumProduceByCompany)
);

// * گزارش سرجمع تولید بر اساس هر محصول در تاریخ مشخص
router.get(
  "/report/produce/sum-products",
  wrapper(controllers.standard.sumProduceByProduct)
);

// * گزارش تولید یک محصول دسته بندی شده بر اساس هر کارخانه در تاریخ مشخص
router.get(
  "/report/produce/product-by-companies",
  wrapper(controllers.standard.produceProductByCompanies)
);

// * گزارش تولید یک کارخانه دسته بندی شده بر اساس هر محصول در تاریخ مشخص
router.get(
  "/report/produce/company-by-products",
  wrapper(controllers.standard.produceCompanyByProducts)
);

// * گزارش مصرف مواد اولیه کارخانه ها در تاریخ مشخص
router.get(
  "/report/consume/raw-materials",
  wrapper(controllers.standard.consumeRawMaterialsByCompanies)
);

// * گزارش مصرف محصول بر اساس پروژه ها در تاریخ مشخص
router.get(
  "/report/consume/product-by-projects",
  wrapper(controllers.standard.consumeProductByProjects)
);

// * گزارش مصرف محصولات و جزییات یک پروژه ها در تاریخ مشخص
router.get(
  "/report/consume/product/project",
  wrapper(controllers.standard.consumeProductOneProject)
);

// * گزارش تولید یک کارخانه بر اساس پروژه در تاریخ مشخص
router.get(
  "/report/produce/company-by-projects",
  wrapper(controllers.standard.produceCompanyByProjects)
);

// * گزارش تولید یک کارخانه در یک پروژه بر اساس هر بارگیری در تاریخ مشخص
router.get(
  "/report/produce/company-projects-by-loads",
  wrapper(controllers.standard.produceCompanyProjectsByLoads)
);

// * مشاهده کارت پیمانه کارخانه ها
router.get("/info/measure-card/", wrapper(controllers.standard.measureCard));

// * گزارش سرجمع تولید دسته بندی شده بر اساس موقعیت بتن ریزی در تاریخ مشخص
router.get(
  "/report/produce/product-by-concreting-position",
  wrapper(controllers.standard.sumProduceByConcretingPosition)
);

// * گزارش جزییات تولید دسته بندی شده بر اساس موقعیت بتن ریزی و هر کارخانه در تاریخ مشخص
router.get(
  "/report/produce/product-by-concreting-position-details",
  wrapper(controllers.standard.sumProduceByConcretingPositionDetails)
);

// * گزارش تولید و بتن ریزی بر اساس نواحی شهری
router.get(
  "/report/produce/produce-by-project-district",
  wrapper(controllers.standard.sumProduceByProjectDistrict)
);

// * گزارش تولید و بتن ریزی بر اساس طرح اختلاط
router.get(
  "/report/produce/produce-by-mix-design",
  wrapper(controllers.standard.sumProduceByMixDesign)
);

// * گزارش آزمایش دودول نرمی ماسه یک تولید کنند بر اساس تمام کارخانه ها
router.get(
  "/report/laboratory/sand-soft-module-avg-by-producer",
  wrapper(controllers.standard.sandSoftModuleAvgByProducer)
);

// * گزارش جزییات آزمایش های دودول نرمی ماسه یک تولید کنند
router.get(
  "/report/laboratory/sand-soft-module-producer-details",
  wrapper(controllers.standard.sandSoftModuleProducerDetails)
);

// * گزارش آزمایش دودول نرمی ماسه هر کارخانه بر اساس کل تولد کننده ها
router.get(
  "/report/laboratory/sand-soft-module-avg-by-company",
  wrapper(controllers.standard.sandSoftModuleAvgByCompany)
);

// * گزارش آزمایش دودول نرمی ماسه یک کارخانه بر اساس تمام تولد کننده ها
router.get(
  "/report/laboratory/sand-soft-module-avg-company-details",
  wrapper(controllers.standard.sandSoftModuleAvgSpecifyCompany)
);

// // * گزارش آمار کلی
// router.get(
//   "/report/general-statistical",
//   wrapper(controllers.standard.generalStatisticalReport)
// );

// * گزارش آمار کلی آزمایشگاه ها
router.get(
  "/report/general-statistical/avg-module",
  wrapper(controllers.standard.generalStatisticalReportAvgModule)
);

// * گزارش آمار کلی مازیس
router.get(
  "/report/general-statistical/senaam-data",
  wrapper(controllers.standard.generalStatisticalReportSenaamData)
);

// * گزارش آمار کلی کارخانه ها
router.get(
  "/report/general-statistical/sum-companies-data",
  wrapper(controllers.standard.generalStatisticalReportCompaniesData)
);

// * گزارش بارهای غیر مجاز از لحاظ مقداری
router.get(
  "/report/Illegal-loads-amount",
  wrapper(controllers.standard.illegalLoadsAmount)
);

// * گزارش بارهای غیر مجاز از لحاظ مسافتی
router.get(
  "/report/Illegal-loads-distance",
  wrapper(controllers.standard.illegalLoadsDistance)
);

// * گزارش میانگین نتایج آزمایشات بتن
router.get(
  "/report/concrete-test-avg-group-by-producer-firm",
  wrapper(controllers.standard.concreteTestAvgGroupByProducerFirm)
);

module.exports = router;
