const { visits } = require("../models/index.models");

module.exports = {
  log: async (req, res, next) => {
    const ForwardedForIp = req.get("X-Forwarded-For");
    visits.create({
      ip: ForwardedForIp,
      url: req.originalUrl,
      user: req?.user?.nationalCode || "guest",
    });
    return next();
  },
};
