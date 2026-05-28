const { appMode } = require("../../configs/app.config");

module.exports = (controller) => (req, res, next) => {
  controller(req, res, next)?.catch((e) => {
    if (appMode === "development") console.log(e);
    return next(e);
  });
};
