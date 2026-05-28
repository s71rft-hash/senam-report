const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/index.controller");

const router = Router();

// * -----------------------------------------------sms--------------------------------------------------------

// * ثبت نام کاربر
router.post(
  "/registration",
  wrapper(controllers.sms.userRegistration)
);


module.exports = router;
