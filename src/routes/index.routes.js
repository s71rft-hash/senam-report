const { Router } = require("express");

const jsonResponse = require("../helpers/response.helper");
const wrapper = require("../helpers/wrapperFunction.helper");
const visit = require("../middlewares/visit.middleware");

const standardRoute = require("./standard.api.routes");
const smsRoute = require("./sms.routes");
const customerRoute = require("./customer.api.routes");
const policeRoute = require("./police.api.routes");
const testRoute = require("./test.api.routes");
const companyRoute = require("./company.api.routes");
const pageRoute = require("./page.routes");
const guestRoute = require("./guest.api.routes");
const laboratoryRoute = require("./laboratory.api.routes");

const auth = require("../middlewares/auth.middleware");

const router = Router();

router.all("/api", (req, res) =>
  res.status(200).json(
    jsonResponse({
      data: null,
      msg: "OK! Service is running....",
      code: 200,
      act: [],
    })
  )
);

router.use(auth.decodeUserToken);

//* request log
router.use(wrapper(visit.log));

router.use("/api/standard", standardRoute);
router.use("/api/sms", smsRoute);
router.use("/api/customer", customerRoute);
router.use("/api/police", policeRoute);
router.use("/api/test", testRoute);
router.use("/api/company", companyRoute);
router.use("/api/guest", guestRoute);
router.use("/api/laboratory", laboratoryRoute);

router.use("/public/page", pageRoute);

router.use((req, res) =>
  res.status(404).json(
    jsonResponse({
      data: null,
      msg: "404 Route not found!",
      code: 404,
      act: [],
    })
  )
);

// eslint-disable-next-line no-unused-vars
router.use((err, req, res, next) =>
  res.status(500).json(
    jsonResponse({
      data: null,
      msg:
        (typeof err === "string" && err) ||
        err?.message ||
        "500 Internal server error!",
      code: 500,
      act: [],
    })
  )
);

module.exports = router;
