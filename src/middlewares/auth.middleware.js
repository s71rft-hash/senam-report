const jwt = require("jsonwebtoken");
const { jwtConfig } = require("../../configs/app.config");

module.exports = {
  decodeUserToken: async (req, res, next) => {
    const { authorization = "" } = req.headers;
    if (
      authorization &&
      /^(Bearer )?([\w-]+\.[\w-]+\.[\w-]+)$/i.test(authorization)
    ) {
      try {
        const regex = /^(Bearer )?([\w-]+\.[\w-]+\.[\w-]+)$/i;
        // eslint-disable-next-line no-unused-vars
        const [match = null, bearer = "Bearer ", token = ""] =
          regex.exec(authorization) || [];

        const {
          preferred_username: nationalCode,
          resource_access: access,
          given_name: firstName,
          family_name: lastName,
        } = jwt.verify(token, jwtConfig.keycloak.publicKey);

        if (!(nationalCode && typeof nationalCode === "string")) {
          req.user = {
            isAuthenticated: false,
            nationalCode: null,
            access: {},
            firstName: null,
            lastName: null,
          };
          return next();
        }

        req.user = {
          isAuthenticated: true,
          nationalCode,
          access,
          firstName,
          lastName,
        };
        return next();
      } catch (err) {
        req.user = {
          isAuthenticated: false,
          nationalCode: null,
          access: {},
          firstName: null,
          lastName: null,
        };
        return next();
      }
    } else {
      req.user = {
        isAuthenticated: false,
        nationalCode: null,
        access: {},
        firstName: null,
        lastName: null,
      };
      return next();
    }
  },
};
