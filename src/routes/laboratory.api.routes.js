const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/laboratory.controller");
const { laboratoryAccess } = require("../middlewares/accessControl.middleware");

const router = Router();

router.use(wrapper(laboratoryAccess));

// * ----------------------------------------------laboratory--------------------------------------------------------

// * گزارش سفارش های ثبت شده یک کارخانه در تاریخ مشخص
router.get("/report/order-reg", wrapper(controllers.orderRegReport));

module.exports = router;
