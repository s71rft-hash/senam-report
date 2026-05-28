const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/index.controller");
const { customerAccess } = require("../middlewares/accessControl.middleware");

const router = Router();

router.use(wrapper(customerAccess));
// * -----------------------------------------------customer Reports--------------------------------------------------------

// * گزارش سرجمع تولید بر اساس کارخانه در تاریخ مشخص
router.get(
  "/report/companies/pre-sale",
  wrapper(controllers.customer.amountsCompaniesHavePreSale)
);

// * گزارش لیست پروژه ها و مقدار بتن ریزی مشتری که در یک کارخانه داشته است
router.get(
  "/report/projects/pre-sale",
  wrapper(controllers.customer.amountsProjectsHavePreSale)
);

// * گزارش لیست سفارش ها و مقدار بتن ریزی مشتری که از یک کارخانه در یک پروژه داشته است
router.get(
  "/report/order-reg/pre-sale",
  wrapper(controllers.customer.amountsOrderRegHavePreSale)
);

// * گزارش لیست بارگیری ها و مقدار آن که مشتری از یک کارخانه در یک پروژه و از یک سفارش داشته است
router.get(
  "/report/loads/pre-sale",
  wrapper(controllers.customer.amountsLoadsHavePreSale)
);

// * گزارش تایید بتن ریزی توسط ناظر
router.get(
  "/report/confirmation/supervisor",
  wrapper(controllers.customer.confirmationSupervisor)
);

module.exports = router;
