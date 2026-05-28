const jwt = require("jsonwebtoken");
const jsonResponse = require("../helpers/response.helper");

module.exports = {
  standardAccess: async (req, res, next) => {
    const { access = {} } = req.user;

    if (!access || !access?.senaam?.roles?.includes("master")) {
      return res.status(403).json(
        jsonResponse({
          data: null,
          msg: "403 FORBIDDEN_ACCESS : Access to this route is not allowed for you!",
          code: 403,
          act: [],
        })
      );
    }
    return next();
  },

  customerAccess: async (req, res, next) => {
    const { access = {} } = req.user;
    const hasCustomerRole = Object.values(access).some((i) =>
      i.roles.includes("customer")
    );

    if (!access || !hasCustomerRole) {
      return res.status(403).json(
        jsonResponse({
          data: null,
          msg: "403 FORBIDDEN_ACCESS : Access to this route is not allowed for you!",
          code: 403,
          act: [],
        })
      );
    }
    return next();
  },

  policeAccess: async (req, res, next) => {
    const { access = {} } = req.user;
    if (!access || !access?.senaam?.roles?.includes("police")) {
      return res.status(403).json(
        jsonResponse({
          data: null,
          msg: "403 FORBIDDEN_ACCESS : Access to this route is not allowed for you!",
          code: 403,
          act: [],
        })
      );
    }
    return next();
  },

  companyAccess: async (req, res, next) => {
    const { access = {} } = req.user;
    const { firmName } = req.params;

    if (!access || !access?.[firmName]?.roles) {
      return res.status(403).json(
        jsonResponse({
          data: null,
          msg: "403 FORBIDDEN_ACCESS : Access to this route is not allowed for you!",
          code: 403,
          act: [],
        })
      );
    }
    return next();
  },

  companySalesManagerAccess: async (req, res, next) => {
    const { access = {} } = req.user;
    const { firmName } = req.params;

    if (!access || !access[firmName].roles?.includes("sales_manager")) {
      return res.status(403).json(
        jsonResponse({
          data: null,
          msg: "403 FORBIDDEN_ACCESS : Access to this route is not allowed for you!",
          code: 403,
          act: [],
        })
      );
    }
    return next();
  },

  cartableAccess: async (req, res, next) => {
    const { access = {} } = req.user;

    if (!access || !access?.senaam?.roles?.includes("standard")) {
      return res.status(403).json(
        jsonResponse({
          data: null,
          msg: "403 FORBIDDEN_ACCESS : Access to this route is not allowed for you!",
          code: 403,
          act: [],
        })
      );
    }
    return next();
  },

  laboratoryAccess: async (req, res, next) => {
    const { access = {} } = req.user;

    const hasLaboratoryRole = access?.laboratories?.roles?.length;

    if (!access || !hasLaboratoryRole) {
      return res.status(403).json(
        jsonResponse({
          data: null,
          msg: "403 FORBIDDEN_ACCESS : Access to this route is not allowed for you!",
          code: 403,
          act: [],
        })
      );
    }
    return next();
  },
};
