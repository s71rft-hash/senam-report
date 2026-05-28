// const _ = require("lodash");

const jsonResponse = require("../helpers/response.helper");
const indexModel = require("../models/index.models");

module.exports = {
  test: async (req, res) => {
    const { a1 } = req.query;

    // const data = await indexModel.cachedReports.create({
    //   input: "",
    //   type: "saeed",
    //   status: "active",
    //   output: [
    //     { saeed: 70, saeed2: 120 },
    //     { saeed: 90, saeed2: 20 },
    //     { saeed: 50 },
    //     { saeed: 20, saeed2: 90 },
    //     { saeed: 120, saeed2: 70 },
    //   ],
    // });

    const findData = await indexModel.cachedReports.findOne({
      _id: "654b4b2cfec3e61fda15f924",
    });

    return res.status(200).json(
      jsonResponse({
        data: findData,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },
};
