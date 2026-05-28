const standard = require("./standard.controller");
const sms = require("./sms.controller");
const customer = require("./customer.controller");
const police = require("./police.controller");
const test = require("./test.controller");
const page = require("./page.controller");
const guest = require("./guest.controller");

module.exports = {
  standard,
  sms,
  customer,
  police,
  test,
  guest,
  page
};
