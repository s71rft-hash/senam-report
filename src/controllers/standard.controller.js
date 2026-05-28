const _ = require("lodash");

const standardModel = require("../models/trino/standard.model");
const jsonResponse = require("../helpers/response.helper");
const miniUtils = require("../utils/mini.utils");
const {
  Validator,
  extend: validatorExtend,
  addCustomMessages: validatorAddCustomMessages,
} = require("node-input-validator");

validatorExtend("uuid", ({ value }) => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(value)) {
    return false;
  }
  return true;
});

validatorAddCustomMessages({
  uuid: "The :attribute field must be a valid UUID.",
});

module.exports = {
  // * گزارش سرجمع تولید دسته بندی شده بر اساس هر محصول در تاریخ مشخص
  sumProduceByProduct: async (req, res) => {
    const { dateFrom, dateTo, orderBy } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };

    const sumProduceByProduct = await standardModel.sumProduceByProduct({
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
    });

    return res.status(200).json(
      jsonResponse({
        data: sumProduceByProduct,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش سرجمع تولید دسته بندی شده بر اساس کارخانه در تاریخ مشخص
  sumProduceByCompany: async (req, res) => {
    const { dateFrom, dateTo, orderBy, firmKey } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, firmKey },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        firmKey: "numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };

    const sumProduceByCompany = await standardModel.sumProduceByCompany({
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
      firmKey: parseInt(firmKey, 10),
    });

    return res.status(200).json(
      jsonResponse({
        data: sumProduceByCompany,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش تولید یک محصول دسته بندی شده بر اساس هر کارخانه در تاریخ مشخص
  produceProductByCompanies: async (req, res) => {
    const { dateFrom, dateTo, orderBy, productKey } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, productKey },
      {
        productKey: "required|numeric",
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };
    const data = await standardModel.produceProductByCompanies({
      productKey,
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
    });

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش تولید یک کارخانه دسته بندی شده بر اساس هر محصول در تاریخ مشخص
  produceCompanyByProducts: async (req, res) => {
    const { dateFrom, dateTo, orderBy, firmKey } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, firmKey },
      {
        firmKey: "required|numeric",
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };

    const data = await standardModel.produceCompanyByProducts({
      firmKey,
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
    });

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش مصرف مواد اولیه کارخانه ها در تاریخ مشخص
  consumeRawMaterialsByCompanies: async (req, res) => {
    const { dateFrom, dateTo, orderBy } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_amount_consume: -1 },
    };

    const data = await standardModel.consumeRawMaterialsByCompanies({
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
    });

    const transformedDataToObj = _.chain(data)
      .groupBy("producer_firm_key")
      .map((value, key) => {
        const filteredData = _.filter(
          value,
          (item) => item.product_key !== null
        );
        if (filteredData.length > 0) {
          return {
            producer_firm_key: parseInt(key),
            producer_firm_name: filteredData[0].producer_firm_name,
            one_of_load_key: filteredData[0].one_of_load_key,
            products: _.map(
              filteredData,
              ({ product_key, product_name, sum_amount_consume }) => ({
                product_key,
                product_name,
                sum_amount_consume,
              })
            ),
          };
        }
        return null;
      })
      .compact()
      .value();

    //! ######################################################################################
    //! ######################این بخش به هیچ عنوان اصولی نمی باشد###########################
    //! ##########بخاطر شرایط بخش فرانت کار و به دلیل مشخص نبودن تایپ محصولات##############
    //! #######مانند سیمان و ماسه هردو در یک کتگوری هستند قرار داده شده###################
    //! ####مشکل اینجاست که درصورت تعریف محصول جدید باید در این بخش محصول اضافه شود!#####
    //! ########################نوع خروجی دیتا تغییر داده شده است###########################
    //! ######################################################################################

    //! ########################################## Start #################################################
    const productsToFinglish = {
      52: "sandWashed", //	ماسه شسته
      47: "cementT1 ", //	سیمان تیپ 1
      48: "cementT2", //	سیمان تیپ 2
      49: "cementT5", //	سیمان تیپ 5
      50: "sandAlmond", //	شن بادامی
      51: "sandPea", //	شن نخودی
      53: "cementPozzolanic", //	سیمان پوزولانی
    };

    const convertedDataForFrontEnd = _.map(
      _.map(transformedDataToObj, (entry) => ({
        ...entry,
        products: _.reduce(
          entry.products,
          (result, product) => {
            result[product.product_key] = product;
            return result;
          },
          {}
        ),
      })),
      (entry) => ({
        ...entry,
        products: _.mapKeys(
          entry.products,
          (value, key) => productsToFinglish[key] || "undefined"
        ),
      })
    );
    //! ########################################### END ################################################

    return res.status(200).json(
      jsonResponse({
        data: convertedDataForFrontEnd,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش مصرف محصول بر اساس پروژه ها در تاریخ مشخص
  consumeProductByProjects: async (req, res) => {
    const {
      dateFrom,
      dateTo,
      projectRenewalCode,
      projectType,
      ownerCode,
      citySection,
      orderBy,
    } = req.query;

    const dataValidate = new Validator(
      {
        dateFrom,
        dateTo,
        projectRenewalCode,
        projectType,
        ownerCode,
        citySection,
        orderBy,
      },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        projectRenewalCode: "integer",
        projectType: "integer",
        ownerCode: "integer",
        citySection: "integer",
        orderBy: "required|in:number,amount",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };

    const data = await standardModel.consumeProductByProjects({
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      projectRenewalCode,
      projectType,
      ownerCode,
      citySection,
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
    });

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش مصرف محصولات و جزییات یک پروژه ها در تاریخ مشخص
  consumeProductOneProject: async (req, res) => {
    const { dateFrom, dateTo, projectKey, orderBy } = req.query;

    const dataValidate = new Validator(
      {
        dateFrom,
        dateTo,
        projectKey,
        orderBy,
      },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        projectKey: "required|uuid",
        orderBy: "required|in:number,amount",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };

    const data = await standardModel.consumeProductOneProject({
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      projectKey,
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
    });

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش تولید یک کارخانه بر اساس پروژه در تاریخ مشخص
  produceCompanyByProjects: async (req, res) => {
    const {
      firmKey = null,
      dateFrom = null,
      dateTo = null,
      orderBy = null,
    } = req.query;

    const dataValidate = new Validator(
      {
        firmKey,
        dateFrom,
        dateTo,
        orderBy,
      },
      {
        firmKey: "required|integer",
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount,date",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
      date: { loading_date: -1 },
    };

    const data = await standardModel.produceCompanyByProjects({
      firmKey,
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
    });

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش تولید یک کارخانه در یک پروژه بر اساس بارگیری ها در تاریخ مشخص
  produceCompanyProjectsByLoads: async (req, res) => {
    const {
      firmKey = null,
      projectKey = null,
      date = null,
      orderBy = null,
    } = req.query;

    const dataValidate = new Validator(
      {
        firmKey,
        projectKey,
        date,
        orderBy,
      },
      {
        firmKey: "required|integer",
        projectKey: "required|uuid",
        date: "required|iso8601",
        orderBy: "required|in:number,amount,date",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
      date: { loading_date: -1 },
    };

    const data = await standardModel.produceCompanyProjectsByLoads({
      firmKey,
      projectKey,
      date: miniUtils.convertDate(date),
      orderBy: order[orderBy] || { loading_date: -1 },
    });

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * مشاهده کارت پیمانه کارخانه ها
  measureCard: async (req, res) => {
    const { firmName = null, loadKey = null } = req.query;

    const dataValidate = new Validator(
      {
        firmName,
        loadKey,
      },
      {
        firmName: "required|minLength:3|maxLength:30",
        loadKey: "required|numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    let data = await standardModel.measureCard({
      firmName,
      loadKey,
    });

    if (data?.length) {
      data = data.map((i) => {
        i.mix_design_detail_list = JSON.parse(i.mix_design_detail_list);
        i.transferred_loads = JSON.parse(i.transferred_loads);
        return i;
      });
    }

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش سرجمع تولید دسته بندی شده بر اساس موقعیت بتن ریزی در تاریخ مشخص
  sumProduceByConcretingPosition: async (req, res) => {
    const { dateFrom, dateTo, orderBy, firmKey } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, firmKey },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        firmKey: "numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };

    const sumProduceByConcretingPosition =
      await standardModel.sumProduceByConcretingPosition({
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        orderBy: order[orderBy] || { sum_discharge_amount: -1 },
        firmKey: parseInt(firmKey, 10),
      });

    return res.status(200).json(
      jsonResponse({
        data: sumProduceByConcretingPosition,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش جزییات تولید دسته بندی شده بر اساس موقعیت بتن ریزی و هر کارخانه در تاریخ مشخص
  sumProduceByConcretingPositionDetails: async (req, res) => {
    const { dateFrom, dateTo, orderBy, firmKey, positionKey } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, firmKey, positionKey },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        positionKey: "required|numeric",
        firmKey: "numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };

    const sumProduceByConcretingPositionDetails =
      await standardModel.sumProduceByConcretingPositionDetails({
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        orderBy: order[orderBy] || { sum_discharge_amount: -1 },
        firmKey: parseInt(firmKey, 10),
        positionKey: parseInt(positionKey, 10),
      });

    return res.status(200).json(
      jsonResponse({
        data: sumProduceByConcretingPositionDetails,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش تولید و بتن ریزی بر اساس نواحی شهری
  sumProduceByProjectDistrict: async (req, res) => {
    const { dateFrom, dateTo, orderBy, firmKey } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, firmKey },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        firmKey: "numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_load: -1 },
      amount: { sum_discharge_amount: -1 },
    };

    const sumProduceByProjectDistrict =
      await standardModel.sumProduceByProjectDistrict({
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        orderBy: order[orderBy] || { sum_discharge_amount: -1 },
        firmKey: parseInt(firmKey, 10),
      });

    return res.status(200).json(
      jsonResponse({
        data: sumProduceByProjectDistrict,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش تولید و بتن ریزی بر اساس طرح اختلاط
  sumProduceByMixDesign: async (req, res) => {
    const { dateFrom, dateTo, orderBy, firmName } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, firmName },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        firmName: "required|minLength:3|maxLength:30",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      date: { discharge_date: -1 },
      amount: { total_discharge_amount: -1 },
    };

    let sumProduceByMixDesign = await standardModel.sumProduceByMixDesign({
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { sum_discharge_amount: -1 },
      firmName,
    });

    if (sumProduceByMixDesign?.length) {
      sumProduceByMixDesign = sumProduceByMixDesign.map((i) => {
        i.product_info = JSON.parse(i.product_info);
        return i;
      });
    }

    return res.status(200).json(
      jsonResponse({
        data: sumProduceByMixDesign,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش آزمایش دودول نرمی ماسه یک تولید کنند بر اساس کارخانه ها
  sandSoftModuleAvgByProducer: async (req, res) => {
    const { orderBy, ProducerKey, dateFrom, dateTo } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, ProducerKey },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        ProducerKey: "numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      count: { sum_count_lab: -1 },
      amount: { avg_fm: -1 },
    };

    const sandSoftModuleAvgByProducer =
      await standardModel.sandSoftModuleAvgByProducer({
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        orderBy: order[orderBy] || { sum_count_lab: -1 },
        ProducerKey,
      });

    return res.status(200).json(
      jsonResponse({
        data: sandSoftModuleAvgByProducer,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش جزییات آزمایش های دودول نرمی ماسه یک تولید کنند
  sandSoftModuleProducerDetails: async (req, res) => {
    const { orderBy, ProducerKey, dateFrom, dateTo } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, ProducerKey },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        ProducerKey: "required|numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      count: { sum_count_lab: -1 },
      amount: { avg_fm: -1 },
    };

    const sandSoftModuleProducerDetails =
      await standardModel.sandSoftModuleProducerDetails({
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        orderBy: order[orderBy] || { sum_count_lab: -1 },
        ProducerKey,
      });

    return res.status(200).json(
      jsonResponse({
        data: sandSoftModuleProducerDetails,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش آزمایش دودول نرمی ماسه هر کارخانه بر اساس تمام تولد کننده ها
  sandSoftModuleAvgByCompany: async (req, res) => {
    const { dateFrom, dateTo, orderBy, firmName } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, firmName },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        firmName: "minLength:3|maxLength:30",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      count: { sum_count_lab: -1 },
      amount: { avg_fm: -1 },
    };

    const sandSoftModuleAvgByCompany =
      await standardModel.sandSoftModuleAvgByCompany({
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        orderBy: order[orderBy] || { sum_count_lab: -1 },
        firmName,
      });

    return res.status(200).json(
      jsonResponse({
        data: sandSoftModuleAvgByCompany,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش آزمایش دودول نرمی ماسه یک کارخانه بر اساس تمام تولد کننده ها
  sandSoftModuleAvgSpecifyCompany: async (req, res) => {
    const { dateFrom, dateTo, orderBy, firmName } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, firmName },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "required|in:number,amount",
        firmName: "required|minLength:3|maxLength:30",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      count: { sum_count_lab: -1 },
      amount: { avg_fm: -1 },
    };

    const sandSoftModuleAvgSpecifyCompany =
      await standardModel.sandSoftModuleAvgSpecifyCompany({
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        orderBy: order[orderBy] || { sum_count_lab: -1 },
        firmName,
      });

    return res.status(200).json(
      jsonResponse({
        data: sandSoftModuleAvgSpecifyCompany,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // // * گزارش آمار کلی
  // generalStatisticalReport: async (req, res) => {
  //   const { firmName = null, dateFrom = null, dateTo = null } = req.query;

  //   const dataValidate = new Validator(
  //     { firmName, dateFrom, dateTo },
  //     {
  //       firmName: "minLength:2|maxLength:30",
  //       dateFrom: "iso8601",
  //       dateTo: "iso8601",
  //     }
  //   );

  //   const nowDate = new Date();

  //   const matched = await dataValidate.check();
  //   if (!matched) {
  //     return res.status(422).json(
  //       jsonResponse({
  //         data: null,
  //         msg: dataValidate.errors,
  //         code: 422,
  //         act: [],
  //       })
  //     );
  //   }

  //   const generalStatisticalReport =
  //     await standardModel.generalStatisticalReport({
  //       dateFrom: miniUtils.beginOfDate(dateFrom || nowDate.toISOString()),
  //       dateTo: miniUtils.endOfDate(dateTo || nowDate.toISOString()),
  //       firmName,
  //     });

  //   return res.status(200).json(
  //     jsonResponse({
  //       data: generalStatisticalReport,
  //       msg: "انجام شد!",
  //       code: 200,
  //       act: [],
  //     })
  //   );
  // },

  // * گزارش آمار کلی
  generalStatisticalReportAvgModule: async (req, res) => {
    const { firmName = null, dateFrom = null, dateTo = null } = req.query;

    const dataValidate = new Validator(
      { firmName, dateFrom, dateTo },
      {
        firmName: "minLength:2|maxLength:30",
        dateFrom: "iso8601",
        dateTo: "iso8601",
      }
    );

    const nowDate = new Date();

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const generalStatisticalReportAvgModule =
      await standardModel.generalStatisticalReportAvgModule({
        dateFrom: miniUtils.beginOfDate(dateFrom || nowDate.toISOString()),
        dateTo: miniUtils.endOfDate(dateTo || nowDate.toISOString()),
        firmName,
      });

    return res.status(200).json(
      jsonResponse({
        data: generalStatisticalReportAvgModule,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش آمار کلی
  generalStatisticalReportSenaamData: async (req, res) => {
    const { dateFrom = null, dateTo = null } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo },
      {
        dateFrom: "iso8601",
        dateTo: "iso8601",
      }
    );

    const nowDate = new Date();

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const generalStatisticalReportSenaamData =
      await standardModel.generalStatisticalReportSenaamData({
        dateFrom: miniUtils.beginOfDate(dateFrom || nowDate.toISOString()),
        dateTo: miniUtils.endOfDate(dateTo || nowDate.toISOString()),
      });

    return res.status(200).json(
      jsonResponse({
        data: generalStatisticalReportSenaamData,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش آمار کلی
  generalStatisticalReportCompaniesData: async (req, res) => {
    const { firmName = null, dateFrom = null, dateTo = null } = req.query;

    const dataValidate = new Validator(
      { firmName, dateFrom, dateTo },
      {
        firmName: "minLength:2|maxLength:30",
        dateFrom: "iso8601",
        dateTo: "iso8601",
      }
    );

    const nowDate = new Date();

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const generalStatisticalReportCompaniesData =
      await standardModel.generalStatisticalReportCompaniesData({
        dateFrom: miniUtils.beginOfDate(dateFrom || nowDate.toISOString()),
        dateTo: miniUtils.endOfDate(dateTo || nowDate.toISOString()),
        firmName,
      });

    return res.status(200).json(
      jsonResponse({
        data: generalStatisticalReportCompaniesData,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش بارهای غیر مجاز از لحاظ مقداری
  illegalLoadsAmount: async (req, res) => {
    const {
      dateFrom,
      dateTo,
      orderBy,
      amount,
      offset = 0,
      limit = 500,
    } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, amount },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "in:date,amount,trunk",
        amount: "required|numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      date: { loading_date: -1 },
      amount: { discharge_amount: -1 },
      trunk: { truck_key: -1 },
    };

    const illegalLoadsAmount = await standardModel.illegalLoadsAmount({
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { loading_date: -1 },
      amount,
      offset,
      limit,
    });

    return res.status(200).json(
      jsonResponse({
        data: illegalLoadsAmount,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش بارهای غیر مجاز از لحاظ مسافتی
  illegalLoadsDistance: async (req, res) => {
    const {
      dateFrom,
      dateTo,
      orderBy,
      distance,
      offset = 0,
      limit = 500,
    } = req.query;

    const dataValidate = new Validator(
      { dateFrom, dateTo, orderBy, distance },
      {
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        orderBy: "in:date,amount,trunk",
        distance: "required|numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      date: { loading_date: -1 },
      distance: { distance_in_meters: -1 },
      trunk: { truck_key: -1 },
    };

    const illegalLoadsDistance = await standardModel.illegalLoadsDistance({
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderBy: order[orderBy] || { loading_date: -1 },
      distance,
      offset,
      limit,
    });

    return res.status(200).json(
      jsonResponse({
        data: illegalLoadsDistance,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * گزارش میانگین نتایج آزمایشات بتن
  concreteTestAvgGroupByProducerFirm: async (req, res) => {
    const {
      firmKey,
      dateFrom,
      dateTo,
      orderBy,
      resistance,
      sampleAge,
      betonFirmKey,
      cementProducer,
    } = req.query;

    const dataValidate = new Validator(
      {
        firmKey,
        dateFrom,
        dateTo,
        orderBy,
        resistance,
        sampleAge,
        betonFirmKey,
        cementProducer,
      },
      {
        firmKey: "numeric",
        dateFrom: "required|iso8601",
        dateTo: "required|iso8601",
        resistance: "numeric",
        sampleAge: "numeric",
        orderBy: "in:number,amount",
        betonFirmKey: "numeric",
        cementProducer: "numeric",
      }
    );

    const matched = await dataValidate.check();
    if (!matched) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: dataValidate.errors,
          code: 422,
          act: [],
        })
      );
    }

    const order = {
      number: { sum_count_concrete_test: -1 },
      amount: { avg_p_result: -1 },
    };

    const data = await standardModel.concreteTestAvgGroupByProducerFirm({
      firmKey,
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      resistance: parseInt(resistance, 10),
      sampleAge: parseInt(sampleAge, 10),
      betonFirmKey,
      cementProducer,
      orderBy: order[orderBy] || { avg_p_result: -1 },
    });

    return res.status(200).json(
      jsonResponse({
        data,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },
};
