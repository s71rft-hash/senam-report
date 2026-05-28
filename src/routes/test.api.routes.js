
const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/index.controller");

const router = Router();


router.get(
  "/test",
  wrapper(controllers.test.test)
);



module.exports = router;

