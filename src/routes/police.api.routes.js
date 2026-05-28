const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/index.controller");
const { policeAccess } = require("../middlewares/accessControl.middleware");

const router = Router();

// router.use(wrapper(policeAccess));
// * -----------------------------------------------police Reports--------------------------------------------------------

// * گزارش بارگیری و سفر ماشین آلات
router.get(
  "/report/trucks/loads",
  wrapper(controllers.police.trucksLoadsReport)
);

module.exports = router;
