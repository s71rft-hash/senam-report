// const _ = require("lodash");

const companyModel = require("../models/trino/company.model");

// const { mazissBaseUrl } = require("../../configs/app.config");
const jsonResponse = require("../helpers/response.helper");
const miniUtils = require("../utils/mini.utils");
const emailUtils = require("../utils/email.utils");
const smsUtils = require("../utils/sms.util");
const excel = require("../utils/excelCreator.utils");

const {
  Validator,
  extend: validatorExtend,
  addCustomMessages: validatorAddCustomMessages,
} = require("node-input-validator");

validatorExtend("mobile", ({ value }) =>
  value?.toString().match(/^(09|\+989|9)(\d{9})$/) ? true : false
);

validatorAddCustomMessages({
  mobile: "The :attribute field must be a valid Mobile Num.",
});

module.exports = {
  // * ارسال فاکتور خرید به ایمیل مشتری
  sendEmailToCustomer: async (req, res) => {
    // const { nationalCode = "" } = req.user;
    const { orderBy = "id", orderType = "asc" } = req.query;
    const { billKey, email } = req.body;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      { orderBy, orderType, firmName, billKey, email },
      {
        orderBy: "in:number,amount,id",
        orderType: "in:ASC,DESC,asc,desc",
        firmName: "required|minLength:3|maxLength:30",
        billKey: "required|numeric",
        email: "required|email",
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
      number: { sum_count_load: ["desc", "DESC"].includes(orderType) ? -1 : 1 },
      amount: {
        sum_discharge_amount: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      id: {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const customerInvoiceDetails = await companyModel.customerInvoiceDetails({
      orderBy: order[orderBy] || {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      billKey,
      firmName,
    });

    if (!customerInvoiceDetails || !customerInvoiceDetails?.[0]) {
      return res.status(200).json(
        jsonResponse({
          data: null,
          msg: "اطلاعات شماره فاکتور ارسالی پیدا نشد!",
          code: 200,
          act: [],
        })
      );
    }

    // if (
    //   !customerInvoiceDetails[0].bill_receiver_email ||
    //   !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    //     customerInvoiceDetails[0].bill_receiver_email
    //   )
    // ) {
    //   return res.status(422).json(
    //     jsonResponse({
    //       data: null,
    //       msg: "در فاکتور انتخابی آدرس ایمیلی صحیح ثبت نشده است",
    //       code: 422,
    //       act: [],
    //     })
    //   );
    // }

    emailUtils.sendInvoice(email, customerInvoiceDetails);

    return res.status(200).json(
      jsonResponse({
        data: customerInvoiceDetails,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * لینک مشاهده فاکتور و صورت حساب مشتری
  sendSmsInvoiceLink: async (req, res) => {
    const { orderBy = "id", orderType = "asc" } = req.query;
    const { billKey, mobile } = req.body;
    const { firmName } = req.params;
    const { firstName } = req.user;

    const dataValidate = new Validator(
      { orderBy, orderType, firmName, billKey, mobile },
      {
        orderBy: "in:number,amount,id",
        orderType: "in:ASC,DESC,asc,desc",
        firmName: "required|minLength:3|maxLength:30",
        billKey: "required|numeric",
        mobile: "required|mobile",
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
      number: { sum_count_load: ["desc", "DESC"].includes(orderType) ? -1 : 1 },
      amount: {
        sum_discharge_amount: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      id: {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const customerInvoiceDetails = await companyModel.customerInvoiceDetails({
      orderBy: order[orderBy] || {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      billKey,
      firmName,
    });

    if (!customerInvoiceDetails || !customerInvoiceDetails?.[0]) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: "اطلاعات فاکتور ارسالی پیدا نشد!",
          code: 422,
          act: [],
        })
      );
    }

    smsUtils.template.send("customerInvoice", mobile, {
      p1: customerInvoiceDetails[0]?.customers_first_name || "",
      p2: `t/page/invoice/${firmName}/${billKey}`,
    });

    return res.status(200).json(
      jsonResponse({
        data: null,
        msg: "انجام شد!",
        code: 200,
        act: [],
      })
    );
  },

  // * ثبت سفارش و پیش فروش برای مشتری قدیمی
  sendSmsPreSaleToOldCustomer: async (req, res) => {
    const { mobile, p1 } = req.body;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      { mobile, p1 },
      {
        mobile: "required|mobile",
        p1: "required",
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

    const sendSmsPreSaleToCustomer =
      await companyModel.sendSmsPreSaleToCustomer({
        firmName,
      });

    if (!sendSmsPreSaleToCustomer || !sendSmsPreSaleToCustomer?.[0]) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: "اطلاعات کارخانه یافت نشد!",
          code: 422,
          act: [],
        })
      );
    }

    const data = await smsUtils.template.send("customerOldPreSale", mobile, {
      p1,
      p2: "",
      p3: "",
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

  // * ثبت سفارش و پیش فروش برای مشتری جدید
  sendSmsPreSaleToNewCustomer: async (req, res) => {
    const { mobile, p1, p2, p3 } = req.body;
    const { firmName } = req.params;
    // const { firstName } = req.user;

    const dataValidate = new Validator(
      { mobile, p1, p2, p3 },
      {
        mobile: "required|mobile",
        p1: "required",
        p2: "required",
        p3: "required",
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

    const sendSmsPreSaleToCustomer =
      await companyModel.sendSmsPreSaleToCustomer({
        firmName,
      });

    if (!sendSmsPreSaleToCustomer || !sendSmsPreSaleToCustomer?.[0]) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: "اطلاعات کارخانه یافت نشد!",
          code: 422,
          act: [],
        })
      );
    }

    const data = await smsUtils.template.send("customerNewPreSale", mobile, {
      p1: p1 || " ",
      p2: p2 || " ",
      p3: p3 || " ",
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

  // * اس ام اس لینک نظرسنجی برای مشتری
  sendSmsRatingToCustomer: async (req, res) => {
    const { mobile, p1, p2, p3 } = req.body;
    const { firmName } = req.params;

    // const { firstName } = req.user;

    const dataValidate = new Validator(
      { mobile, p1, p2, p3 },
      {
        mobile: "required|mobile",
        p1: "required",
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

    const sendSmsRatingToCustomer = await companyModel.sendSmsRatingToCustomer({
      firmName,
    });

    if (!sendSmsRatingToCustomer || !sendSmsRatingToCustomer?.[0]) {
      return res.status(422).json(
        jsonResponse({
          data: null,
          msg: "اطلاعات کارخانه یافت نشد!",
          code: 422,
          act: [],
        })
      );
    }

    const data = await smsUtils.template.send("customerRating", mobile, {
      p1: p1 || " ",
      p2: sendSmsRatingToCustomer[0]?.firm_name || " ",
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

  // * گزارش اکسل مصرف مواد اولیه بر اساس برنامه تحویل
  excelRawMaterialsOrderReg: async (req, res) => {
    const {
      orderBy = "orderRegKey",
      orderType = "desc",
      dateFrom = "",
      dateTo = "",
      orderRegKey = 0,
      customerFullName = null,
    } = req.query;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      {
        firmName,
        orderBy,
        orderType,
        dateFrom,
        dateTo,
        orderRegKey,
        customerFullName,
      },
      {
        firmName: "required|minLength:2|maxLength:30",
        orderBy: "required|in:orderRegKey,dischargeDate",
        orderType: "required|in:ASC,DESC,asc,desc",
        dateFrom: "iso8601",
        dateTo: "iso8601",
        orderRegKey: "numeric",
        customerFullName: "minLength:2|maxLength:30",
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
      orderRegKey: {
        order_reg_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dischargeDate: {
        discharge_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const rawMaterialsOrderReg = await companyModel.excelRawMaterialsOrderReg({
      firmName,
      orderBy: order[orderBy] || {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      orderRegKey,
      customerFullName,
    });

    return excel.simple(
      {
        fileName: "RawMaterialsOrderReg",
        values: rawMaterialsOrderReg,
        keys: {
          row_num: "ردیف",
          order_reg_key: "کد برنامه تحویل",
          bill_key: "شماره قبض",
          customer_full_name: "نام مشتری",
          discharge_date: "تاریخ تحویل",
          proj_name: "نام پروژه",
          md_title: "نام محصول بتن",
          sum_load_cube: "جمع تحویل(متر مکعب)",
          sum_discharge_amount: "(جمع تحویل(تن",
          counts_loads: "تعداد بارگیری",
          gravel: "(تن)شن",
          cement: "سیمان(تن)",
          sand: "ماسه(تن)",
          water: "آب(تن)",
          admixture: "افزودنی",
        },
        sheetName: "raw-materials-order",
        title: "گزارش مصرف مواد اولیه بر اساس طرح اختلاط",
        option: {
          autoFilter: {
            from: {
              row: 2,
              column: 3,
            },
            to: {
              row: 2,
              column: 6,
            },
          },
          width: [10, 17, 25, 15, 20, 20, 20, 20, 13, 15, 15, 15, 15, 15],
          func: {
            row_num: (v, i, j) => j + 1,
            bill_key: (v, i) => v[i] || "----",
            customer_full_name: (v, i) => v[i] || "----",
            proj_name: (v, i) => v[i] || "----",
            md_title: (v, i) => v[i] || "----",
            discharge_date: (v, i) => miniUtils.convertDateToPersianDate(v[i]),
          },
        },
        addition: (i, s) => {
          const currentRowNum = i.rowCount;
          const footerRowNum = currentRowNum - 1;
          i.lastRow.values = [
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${footerRowNum}"),)))`,
              type: "decimal",
            },
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${footerRowNum}"),)))`,
            },
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${footerRowNum}"),)))`,
            },
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${footerRowNum}"),)))`,
            },
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${footerRowNum}"),)))`,
            },
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${footerRowNum}"),)))`,
            },
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${footerRowNum}"),)))`,
            },
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${footerRowNum}"),)))`,
            },
          ];

          i.lastRow.eachCell({ includeEmpty: true }, (cell, rowNumber) => {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "ffcc99" },
            };
            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
          });

          i.mergeCells(currentRowNum, 1, currentRowNum, 7);
        },
      },
      res
    );
  },

  // * گزارش اکسل فروش رسمی و غیر رسمی مصالح
  excelSalesMaterials: async (req, res) => {
    const {
      orderBy = "billDate",
      orderType = "desc",
      dateFrom = "",
      dateTo = "",
      factType = null,
    } = req.query;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      {
        firmName,
        orderBy,
        orderType,
        dateFrom,
        dateTo,
        factType,
      },
      {
        firmName: "required|minLength:2|maxLength:30",
        orderBy: "required|in:billDate",
        orderType: "required|in:ASC,DESC,asc,desc",
        dateFrom: "iso8601",
        dateTo: "iso8601",
        factType: "in:official,unofficial",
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
      billDate: {
        bill_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const salesMaterials = await companyModel.excelSalesMaterials({
      firmName,
      orderBy: order[orderBy] || {
        bill_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      unofficialFactType: factType === "unofficial",
      officialFactType: factType === "official",
    });

    return excel.simple(
      {
        fileName: "salesMaterialsExcel",
        values: salesMaterials,
        keys: {
          row_num: "ردیف",
          bill_key: "شماره سریال",
          order_reg_key: "شماره سفارش",
          bill_date: "تاریخ صدور فاکتور",
          fact_no: "(رسمی)شماره فاکتور",
          customer_full_name: "نام مشتری",
          customer_id_no: "کد ملی مشتری",
          person_type: "نوع مشتری",
          customer_mobile: "موبایل مشتری",
          customer_address: "آدرس مشتری",
          postal_code: "کد پستی",
          prod_name: "نام محصول",
          load_cube: "جمع تحویل(متر مکعب)",
          discharge_amount: "جمع تحویل(تن)",
          total_included_cost: "جمع فروش مشمول",
          total_included_cost_without_tax: "مجموع فروش مشمول بدون مالیات",
          total_not_included_cost: "جمع فروش غیر مشمول",
          // total_not_included_cost_without_tax: "مجموع فروش غیرمشمول بدون مالیات",
          total_cost: "جمع کل",
          total_beton_cost: "مجموع خالص فروش محصول",
          total_cost_with_tax: "جمع کل با مالیات",
          total_tax: "جمع مالیات",
          total_discount: "جمع تخفیف",
          total_transport_cost: "جمع هزینه حمل و کسری ترانسپورت",
          total_afzodani_cost: "جمع هزینه افزودنی",
          total_pump_cost: "هزینه پمپ دکل",
        },
        sheetName: "sales-materials",
        title: "گزارش فروش",
        option: {
          autoFilter: {
            from: {
              row: 2,
              column: 1,
            },
            to: {
              row: 2,
              column: 21,
            },
          },
          width: [
            10, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20,
          ],
          func: {
            row_num: (v, i, j) => j + 1,
            bill_date: (v, i) => miniUtils.convertDateToPersianDate(v[i]),
            bill_key: (v, i) => Number(v[i]),
            total_tax: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_tax) || 0;
              } catch (e) {
                return 0;
              }
            },
            total_cost: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_cost) || 0;
              } catch (e) {
                return 0;
              }
            },
            total_discount: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_discount) || 0;
              } catch (e) {
                return 0;
              }
            },

            total_afzodani_cost: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_afzodani_cost) || 0;
              } catch (e) {
                return 0;
              }
            },
            total_pump_cost: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_pump_cost) || 0;
              } catch (e) {
                return 0;
              }
            },

            total_cost_with_tax: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_cost_with_tax) || 0;
              } catch (e) {
                return 0;
              }
            },
            total_included_cost: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_included_cost) || 0;
              } catch (e) {
                return 0;
              }
            },

            total_transport_cost: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_transport_cost) || 0;
              } catch (e) {
                return 0;
              }
            },
            total_not_included_cost: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_not_included_cost) || 0;
              } catch (e) {
                return 0;
              }
            },
            total_beton_cost: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return parseInt(data?.[0]?.total_beton_cost) || 0;
              } catch (e) {
                return 0;
              }
            },
            // total_not_included_cost_without_tax: (v) => {
            //   try {
            //     const data = JSON.parse(v.aggregated_costs);
            //     return parseInt(data?.[0]?.total_not_included_cost_without_tax) || 0;
            //   } catch (e) {
            //     return 0;
            //   }
            // },
            total_included_cost_without_tax: (v) => {
              try {
                const data = JSON.parse(v.aggregated_costs);
                return (
                  parseInt(data?.[0]?.total_included_cost_without_tax) || 0
                );
              } catch (e) {
                return 0;
              }
            },

            person_type: (v, i) => (parseInt(v[i]) === 26 ? "حقوقی" : "حقیقی"),
            load_cube: (v, i) => Number(Number(v[i]).toFixed(2)),
            discharge_amount: (v, i) =>
              Number((Number(v[i]) / 1000).toFixed(3)),
          },
        },
        addition: (i, s) => {
          const lastRowIndex = i.lastRow.number;
          const nextRow = i.getRow(lastRowIndex + 1);
          nextRow.values = [
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            "سرجمع",
            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },

            {
              formula: `SUMPRODUCT(VALUE(INDEX(INDIRECT(SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"3:"&SUBSTITUTE(ADDRESS(1,COLUMN(),4),"1","")&"${lastRowIndex}"),)))`,
              type: "decimal",
            },
          ];

          nextRow.eachCell({ includeEmpty: true }, (cell, rowNumber) => {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "ffcc99" },
            };
            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
          });
          i.mergeCells(lastRowIndex + 1, 1, lastRowIndex + 1, 12);
        },
      },
      res
    );
  },

  // * گزارش اکسل ورود مواد اولیه
  excelEntryMaterials: async (req, res) => {
    const {
      orderBy = "bnDate",
      orderType = "desc",
      dateFrom = "",
      dateTo = "",
    } = req.query;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      {
        firmName,
        orderBy,
        orderType,
        dateFrom,
        dateTo,
      },
      {
        firmName: "required|minLength:2|maxLength:30",
        orderBy: "required|in:bnDate",
        orderType: "required|in:ASC,DESC,asc,desc",
        dateFrom: "iso8601",
        dateTo: "iso8601",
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
      billDate: {
        bn_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const entryMaterials = await companyModel.excelEntryMaterials({
      firmName,
      orderBy: order[orderBy] || {
        bn_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
    });

    return excel.simple(
      {
        fileName: "entryMaterialsExcel",
        values: entryMaterials,
        keys: {
          row_num: "ردیف",
          bill_no: "شماره قبض",
          bn_date: "تاریخ قبض",
          enter_type_desc: "نوع ورود",
          prod_name: "نام کالا",
          total_weight: "وزن خالص",
          seller_name: "تامین کننده",
          transporter_name: "پیمانکار حمل",
        },
        sheetName: "entry-materials",
        title: "گزارش ورود مواد اولیه",
        option: {
          autoFilter: {
            from: {
              row: 2,
              column: 1,
            },
            to: {
              row: 2,
              column: 8,
            },
          },
          width: [10, 20, 20, 20, 20, 20, 20, 20],
          func: {
            row_num: (v, i, j) => j + 1,
            bn_date: (v, i) =>
              miniUtils.convertDateToPersianDate(v[i]) || "----",
            seller_name: (v, i) => v[i] || "----",
            transporter_name: (v, i) => v[i] || "----",
            total_weight: (v, i) => v[i] || 0,
          },
        },
      },
      res
    );
  },

  // * گزارش اکسل تفصیلی میکسرها
  excelTruckMixer: async (req, res) => {
    const {
      orderBy = "date",
      orderType = "desc",
      dateFrom = "",
      dateTo = "",
      customerFullName = null,
      projectName = null,
      driverName = null,
      projectAddress = null,
      mixerPlate = null,
      loadReturnType = null,
    } = req.query;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      {
        firmName,
        orderBy,
        orderType,
        dateFrom,
        dateTo,
        customerFullName,
        projectName,
        driverName,
        projectAddress,
        mixerPlate,
        loadReturnType,
      },
      {
        firmName: "required|minLength:2|maxLength:30",
        orderBy: "required|in:date,project",
        orderType: "required|in:ASC,DESC,asc,desc",
        dateFrom: "iso8601",
        dateTo: "iso8601",
        customerFullName: "minLength:2|maxLength:30",
        projectName: "minLength:2|maxLength:40",
        driverName: "minLength:2|maxLength:30",
        projectAddress: "minLength:2|maxLength:60",
        mixerPlate: "minLength:1|maxLength:60",
        loadReturnType: "in:customerDebit,waste,LoadCancellation",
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
      date: {
        loading_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      project: {
        proj_name: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const TruckMixer = await companyModel.excelTruckMixer({
      firmName,
      orderBy: order[orderBy] || {
        bill_key: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      customerFullName,
      projectName,
      driverName,
      projectAddress,
      mixerPlate,
      loadReturnType,
    });

    return excel.simple(
      {
        fileName: "TruckMixerReport",
        values: TruckMixer,
        keys: {
          row_num: "ردیف",
          load_key: "کد بارگیری",
          loading_date: "تاریخ بارگیری",
          customer_full_name: "نام مشتری",
          proj_name: "نام پروژه",
          compressive_strength: "مقاومت",
          discharge_amount: "مقدار بارگیری(کیلوگرم)",
          load_cube: "مقدار بارگیری(مترمکعب)",
          driver_name: "نام راننده",
          driver_mobile: "شماره موبایل راننده",
          returned_type_name: "وضعیت بارگیری",
          pelak: "پلاک ماشین",
          proj_address: "آدرس پروژه",
        },
        sheetName: "truck-mixer-report",
        title: "گزارش تفصیلی میکسرها",
        option: {
          autoFilter: {
            from: {
              row: 2,
              column: 1,
            },
            to: {
              row: 2,
              column: 13,
            },
          },
          width: [10, 12, 15, 25, 20, 10, 20, 25, 15, 20, 15, 15, 40],
          func: {
            row_num: (v, i, j) => j + 1,
            loading_date: (v, i) => miniUtils.convertDateToPersianDate(v[i]),
            customer_full_name: (v, i) => v[i] || "----",
            proj_name: (v, i) => v[i] || "----",
            compressive_strength: (v, i) => v[i] || "----",
            discharge_amount: (v, i) => v[i] || 0,
            load_cube: (v, i) => v[i] || 0,
            driver_name: (v, i) => v[i] || 0,
            driver_mobile: (v, i) => v[i] || 0,
            pelak: (v, i) => v[i] || "----",
            returned_type_name: (v, i) => v[i] || "عادی",
            proj_address: (v, i) => v[i] || "----",
          },
        },
      },
      res
    );
  },

  // * گزارش اکسل تجمیعی میکسرها
  excelTruckMixerAggregate: async (req, res) => {
    const {
      orderBy = "amount",
      orderType = "desc",
      dateFrom = "",
      dateTo = "",
      mixerPlate = null,
      owner = null,
    } = req.query;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      {
        firmName,
        orderBy,
        orderType,
        dateFrom,
        dateTo,
        mixerPlate,
        owner,
      },
      {
        firmName: "required|minLength:2|maxLength:30",
        orderBy: "required|in:date,number,amount",
        orderType: "required|in:ASC,DESC,asc,desc",
        dateFrom: "iso8601",
        dateTo: "iso8601",
        mixerPlate: "minLength:1|maxLength:60",
        owner: "minLength:2|maxLength:30",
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
      date: {
        last_loading_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      number: {
        count_loads: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      amount: {
        total_discharge_amount: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const TruckMixerAggregate = await companyModel.excelTruckMixerAggregate({
      firmName,
      orderBy: order[orderBy] || {
        number: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      plate: mixerPlate,
      owner,
    });

    return excel.simple(
      {
        fileName: "TruckMixerAggregateReport",
        values: TruckMixerAggregate,
        keys: {
          row_num: "ردیف",
          pelak: "پلاک ماشین",
          total_discharge_amount: "جمع تناژ حمل",
          total_load_cube: "جمع متراژ حمل",
          count_loads: "تعداد بارگیری",
          firm_name: "کارخانه مالک",
          last_loading_date: "تاریخ آخرین بارگیری",
        },
        sheetName: "truck-mixer-aggregate-report",
        title: "گزارش تجمیعی میکسرها",
        option: {
          autoFilter: {
            from: {
              row: 2,
              column: 1,
            },
            to: {
              row: 2,
              column: 7,
            },
          },
          width: [10, 12, 15, 25, 20, 10, 20],
          func: {
            row_num: (v, i, j) => j + 1,
            pelak: (v, i) => v[i] || "----",
            last_loading_date: (v, i) =>
              miniUtils.convertDateToPersianDate(v[i]),
            firm_name: (v, i) => v[i] || "----",
            total_discharge_amount: (v, i) => v[i] || 0,
            total_load_cube: (v, i) => v[i] || 0,
            count_loads: (v, i) => v[i] || 0,
          },
        },
      },
      res
    );
  },

  // * گزارش اکسل مصرف مواد اولیه بر اساس اطلاعات بچینگ به تفکیک برنامه تحویل
  excelConsumeRawMaterialsByOrderReg: async (req, res) => {
    const {
      orderBy = "date",
      orderType = "desc",
      dateFrom = "",
      dateTo = "",
      customerFullName = null,
      projectName = null,
    } = req.query;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      {
        orderBy,
        orderType,
        dateFrom,
        dateTo,
        customerFullName,
        firmName,
        projectName,
      },
      {
        firmName: "required|minLength:2|maxLength:30",
        orderBy: "required|in:date,number,amount",
        orderType: "required|in:ASC,DESC,asc,desc",
        dateFrom: "iso8601",
        dateTo: "iso8601",
        customerFullName: "minLength:2|maxLength:30",
        projectName: "minLength:2|maxLength:40",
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
      date: {
        discharge_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const consumeRawMaterialsByOrderReg =
      await companyModel.excelConsumeRawMaterialsByOrderReg({
        firmName,
        orderBy: order[orderBy] || {
          number: ["desc", "DESC"].includes(orderType) ? -1 : 1,
        },
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        customerFullName,
        projectName,
      });

    return excel.simple(
      {
        fileName: "ConsumeRawMaterialsByOrderReg",
        values: consumeRawMaterialsByOrderReg,
        keys: {
          row_num: "ردیف",
          discharge_date: "تاریخ بتن ریزی",
          customer_full_name: "نام مشتری",
          order_reg_key: "کد برنامه تحویل",
          ware_name: "نام محصول",
          proj_name: "نام پروژه",
          total_shen: "شن (تن)",
          total_maseh: "ماسه (تن)",
          total_ab: "آب (تن)",
          total_siman: "سیمان (تن)",
          total_filler: "فیلر (تن)",
          total_afzodani: "افزودنی (تن)",
          total_combined: "جمع (تن)",
        },
        sheetName: "consume-rawMaterials-byOrderReg",
        title:
          "گزارش مصرف مواد اولیه بر اساس اطلاعات بچینگ به تفکیک برنامه تحویل",
        option: {
          autoFilter: {
            from: {
              row: 2,
              column: 1,
            },
            to: {
              row: 2,
              column: 12,
            },
          },
          width: [10, 15, 15, 15, 20, 25, 15, 15, 15, 15, 15, 20],
          func: {
            row_num: (v, i, j) => j + 1,
            discharge_date: (v, i) => miniUtils.convertDateToPersianDate(v[i]),
            customer_full_name: (v, i) => v[i] || "----",
            ware_name: (v, i) => v[i] || "----",
            proj_name: (v, i) => v[i] || "----",
            total_combined: (v, i) =>
              v.total_shen +
              v.total_maseh +
              v.total_ab +
              v.total_siman +
              v.total_filler +
              v.total_afzodani,
          },
        },
      },
      res
    );
  },

  // * گزارش اکسل وجه دریافتی از مشتری
  excelReceivePaymentCustomer: async (req, res) => {
    const {
      orderBy = "date",
      orderType = "desc",
      customerKey = null,
      dateFilterType = "deliver_date",
      dateFrom = null,
      dateTo = null,
      paymentType = null,
      paymentAmount = null,
      paymentStatus = null,
      paymentBank = null,
    } = req.query;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      {
        firmName,
        orderBy,
        orderType,
        customerKey,
        dateFilterType,
        dateFrom,
        dateTo,
        paymentType,
        paymentAmount,
        paymentStatus,
        paymentBank,
      },
      {
        firmName: "required|minLength:2|maxLength:30",
        orderBy: "required|in:date",
        orderType: "required|in:ASC,DESC,asc,desc",
        customerKey: "numeric",
        paymentAmount: "numeric",
        dateFilterType: "in:deliver_date,due_date",
        dateFrom: "iso8601",
        dateTo: "iso8601",
        paymentType: "numeric",
        paymentBank: "numeric",
        paymentStatus: "numeric",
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
      date: {
        deliver_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const excelReceivePaymentCustomer =
      await companyModel.excelReceivePaymentCustomer({
        firmName,
        orderBy: order[orderBy] || {
          due_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
        },
        dateFrom: miniUtils.beginOfDate(dateFrom),
        dateTo: miniUtils.endOfDate(dateTo),
        customerKey,
        dateFilterType,
        paymentType,
        paymentAmount,
        paymentStatus,
        paymentBank,
      });

    return excel.simple(
      {
        fileName: "excelReceivePaymentCustomer",
        values: excelReceivePaymentCustomer,
        keys: {
          row_num: "ردیف",
          customer_full_name: "نام مشتری",
          deliver_date: "تاریخ دریافت",
          payment_amount: "مبلغ",
          payment_type_description: "نوع پرداخت",
          payment_status: "وضعیت سند",
          payment_desc: "شرح",
          due_date: "تاریخ سررسید",
          created_at: "تاریخ ثبت",
        },
        sheetName: "Receive-Payment-Customer",
        title: "گزارش پرداخت مشتریان",
        option: {
          width: [8, 20, 16, 25, 15, 13, 70, 16, 16],
          func: {
            row_num: (v, i, j) => j + 1,
            deliver_date: (v, i) => miniUtils.convertDateToPersianDate(v[i]),
            due_date: (v, i) => miniUtils.convertDateToPersianDate(v[i]),
            created_at: (v, i) => miniUtils.convertDateToPersianDate(v[i]),
          },
        },
      },
      res
    );
  },

  // * گزارش اکسل ورود و خروج مواد اولیه
  excelRawMaterialsInOut: async (req, res) => {
    const {
      orderBy = "date",
      orderType = "desc",
      billNo = null,
      bringerName = null,
      dateFrom = null,
      dateTo = null,
      pelakNo = null,
      producerFirm = null,
      sellerKey = null,
      wareCode = null,
    } = req.query;
    const { firmName } = req.params;

    const dataValidate = new Validator(
      {
        firmName,
        orderBy,
        orderType,
        billNo,
        bringerName,
        dateFrom,
        dateTo,
        pelakNo,
        producerFirm,
        sellerKey,
        wareCode,
      },
      {
        firmName: "required|minLength:2|maxLength:30",
        orderBy: "required|in:date",
        orderType: "required|in:ASC,DESC,asc,desc",
        billNo: "numeric",
        bringerName: "minLength:2|maxLength:30",
        dateFrom: "iso8601",
        dateTo: "iso8601",
        pelakNo: "minLength:1|maxLength:8",
        producerFirm: "numeric",
        sellerKey: "numeric",
        wareCode: "numeric",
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
      date: {
        entry_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
    };

    const excelRawMaterialsInOut = await companyModel.excelRawMaterialsInOut({
      firmName,
      orderBy: order[orderBy] || {
        due_date: ["desc", "DESC"].includes(orderType) ? -1 : 1,
      },
      dateFrom: miniUtils.beginOfDate(dateFrom),
      dateTo: miniUtils.endOfDate(dateTo),
      billNo,
      bringerName,
      pelakNo,
      producerFirm,
      sellerKey,
      wareCode,
    });

    return excel.simple(
      {
        fileName: "excelRawMaterialsInOut",
        values: excelRawMaterialsInOut,
        keys: {
          row_num: "ردیف",
          // permit_key: "شماره قبض",
          bill_no: "شماره قبض",
          entry_date: "تاریخ ورود",
          bringer_name: "نام راننده",
          bringer_mobile: "موبایل راننده",
          full_pelak: "پلاک",
          truck_empty: "وزن خالی باسکول",
          truck_full: "وزن پر باسکول",
          truck_wight: "وزن خالص باسکول",
          bn_truck_empty: "وزن خالی قبض",
          bn_truck_full: "وزن پر قبض",
          bn_truck_wight: "وزن خالص قبض",
          fp_prod_name: "نام محصول",
          firm_name: "تولید کننده",
          firm_first_name: "نام کارخانه تولید کننده",
          seller_full_name: "نام فروشنده",
        },
        sheetName: "excel-Raw-Materials-In-Out",
        title: "گزارش ورود و خروج مواد اولیه",
        option: {
          width: [8, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20],
          func: {
            row_num: (v, i, j) => j + 1,
            entry_date: (v, i) => miniUtils.convertDateToPersianDate(v[i]),
            truck_wight: (v, i) => v["truck_full"] - v["truck_empty"] || "",
            bn_truck_wight: (v, i) =>
              v["bn_truck_full"] - v["bn_truck_empty"] || "",
          },
        },
      },
      res
    );
  },
};
