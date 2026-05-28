const { Router } = require("express");

const wrapper = require("../helpers/wrapperFunction.helper");
const controllers = require("../controllers/index.controller");

const router = Router();


// * -----------------------------------------------pages--------------------------------------------------------
// * مشاهده فاکتور مشتری به صورت html
router.get("/invoice/:firmName/:billKey", wrapper(controllers.page.invoiceDetailsPage));


module.exports = router;
