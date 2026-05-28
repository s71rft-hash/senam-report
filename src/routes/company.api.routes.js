const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/company.controller");
const { companyAccess } = require("../middlewares/accessControl.middleware");

const router = Router();

router.use("/:firmName", wrapper(companyAccess));

// * -----------------------------------------------company--------------------------------------------------------

// * ارسال فاکتور به ایمیل خریدار
router.post(
  "/:firmName/invoice/email",
  wrapper(controllers.sendEmailToCustomer)
);

// * ارسال لینک فاکتور به موبایل خریدار
router.post("/:firmName/invoice/sms", wrapper(controllers.sendSmsInvoiceLink));

// * ثبت سفارش و پیش فروش برای مشتری جدید
router.post(
  "/:firmName/pre-sale/new-customer/sms",
  wrapper(controllers.sendSmsPreSaleToNewCustomer)
);

// * ثبت سفارش و پیش فروش برای مشتری قدیمی
router.post(
  "/:firmName/pre-sale/old-customer/sms",
  wrapper(controllers.sendSmsPreSaleToOldCustomer)
);

// * گزارش اکسل مصرف مواد اولیه بر اساس برنامه تحویل
router.get(
  "/:firmName/excel/report/consume/order-registration/raw-materials",
  wrapper(controllers.excelRawMaterialsOrderReg)
);

// * گزارش اکسل فروش رسمی و غیر رسمی مصالح
router.get(
  "/:firmName/excel/report/sales/materials",
  wrapper(controllers.excelSalesMaterials)
);

// * گزارش اکسل ورود مواد اولیه
router.get(
  "/:firmName/excel/report/entry/materials",
  wrapper(controllers.excelEntryMaterials)
);

// * گزارش اکسل تفصیلی میکسرها
router.get(
  "/:firmName/excel/report/truck/mixer",
  wrapper(controllers.excelTruckMixer)
);

// * گزارش اکسل تجمیعی میکسرها
router.get(
  "/:firmName/excel/report/truck/mixer/aggregate",
  wrapper(controllers.excelTruckMixerAggregate)
);

// * گزارش اکسل مصرف مواد اولیه بر اساس اطلاعات بچینگ به تفکیک برنامه تحویل
router.get(
  "/:firmName/excel/report/consume/raw-materials/by-order-registration",
  wrapper(controllers.excelConsumeRawMaterialsByOrderReg)
);

// * ارسال لینک نظرسنجی به مشتری
router.post(
  "/:firmName/rating/sms",
  wrapper(controllers.sendSmsRatingToCustomer)
);

// * گزارش اکسل وجه دریافتی از مشتری
router.get(
  "/:firmName/excel/report/receive-payment",
  wrapper(controllers.excelReceivePaymentCustomer)
);


// * گزارش اکسل ورود خروج مواد اولیه
router.get(
  "/:firmName/excel/report/raw-materials/in-out",
  wrapper(controllers.excelRawMaterialsInOut)
);


module.exports = router;
