const trino = require("../../helpers/trino.helper");
const queryOnAllCompany = require("../../helpers/generateQueryAllCompany");

module.exports = {
  paginator: (query = "", { offset = 0, limit = 10 }) => {
    const parsedOffset = parseInt(offset, 10);
    const parsedLimit = parseInt(limit, 10);
    return `${query}
      OFFSET ${parsedOffset}
      LIMIT ${parsedLimit}`;
  },
  sorter: (query, sortColumns) => {
    if (!sortColumns || Object.keys(sortColumns).length === 0) {
      return query;
    }

    const sortedSql = Object.entries(sortColumns).map(([column, order]) => ({
      column,
      order: order === -1 ? "desc" : "asc",
    }));

    const finalSortedSql = sortedSql
      .map((sort) => `${sort.column} ${sort.order}`)
      .join(", ");

    return `${query} ORDER BY ${finalSortedSql}`;
  },

  // ***********************************

  // * جزییات فاکتور خرید یک مشتری
  customerInvoiceDetails: async ({
    orderBy = null,
    firmName = "",
    billKey = 0,
  }) => {
    const finalSql = `
SELECT
    _company_.public.bills.bill_key        as bill_key            ,
    _company_.public.bills.order_reg_key   as order_reg_key       ,
    _company_.public.bills.fact_type       as fact_type           ,
    _company_.public.bills.fact_no         as fact_no             ,
    _company_.public.bills.bill_desc       as bill_desc           ,
    _company_.public.bills.receiver        as bill_receiver       ,
    _company_.public.bills.send_type       as bill_send_type      ,
    _company_.public.bills.receiver_mobile as bill_receiver_mobile,
    _company_.public.bills.receiver_email  as bill_receiver_email ,
    _company_.public.bills.bill_date       as bill_date           ,
    _company_.public.bills.customer_key    as customer_key        ,
    _company_.public.bills.status          as bill_status         ,
    _company_.public.bills.created_at      as bill_created_at     ,
    _company_.public.costs.cost_key        as cost_key            ,
    _company_.public.costs.cost_type       as cost_type           ,
    _company_.public.costs.quantity        as cost_quantity       ,
    _company_.public.costs.cost_price      as cost_price          ,
    _company_.public.costs.discount        as cost_discount       ,
    _company_.public.costs.avarez          as cost_avarez         ,
    _company_.public.costs.cost_desc       as cost_desc           ,
    general_cost_type.description          as cost_type_name      ,
    _company_.public.customers.first_name  as customers_first_name,
    _company_.public.customers.cust_name   as customers_last_name ,
    _company_.public.customers.id_no       as customers_id_no     ,
    senaam.public.projects.proj_name       as proj_name           ,
    senaam.public.projects.proj_address    as proj_address
FROM
_company_.public.bills
LEFT JOIN
_company_.public.order_registration
ON
_company_.public.bills.order_reg_key = _company_.public.order_registration.order_reg_key
LEFT JOIN
_company_.public.costs
ON
_company_.public.bills.bill_key = _company_.public.costs.bill_key
LEFT JOIN
_company_.public.ps_details
ON
_company_.public.order_registration.ps_detail_key = _company_.public.ps_details.ps_detail_key
LEFT JOIN
_company_.public.pre_sale
ON
_company_.public.ps_details.pre_sale_key = _company_.public.pre_sale.pre_sale_key
LEFT JOIN
_company_.public.customers
ON
_company_.public.pre_sale.customer_key = _company_.public.customers.customer_key
LEFT JOIN
    senaam.public.projects
ON
_company_.public.pre_sale.proj_key = senaam.public.projects.proj_key
LEFT JOIN
    senaam.public.general as general_cost_type
ON
_company_.public.costs.cost_type = general_cost_type.code
WHERE
_company_.public.bills.bill_key = ${billKey}
    `;
    const queryAllCompany = await queryOnAllCompany(finalSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);
    const finalSqlSorted = module.exports.sorter(queryAllCompany, orderBy);
    const result = await trino(finalSqlSorted);
    return result;
  },

  // * جزییات فاکتور خرید یک مشتری
  sendSmsPreSaleToCustomer: async ({ firmName = "" }) => {
    const finalSql = `
select
    senaam.public.firms.firm_key,
    senaam.public.firms.firm_name
from
    senaam.public.firms
where
    senaam.public.firms.firm_name_e = '${firmName}'
`;
    const result = await trino(finalSql);
    return result;
  },

  // * گزارش اکسل مصرف مواد اولیه بر اساس برنامه تحویل
  excelRawMaterialsOrderReg: async ({
    orderBy = null,
    firmName = "",
    dateFrom = null,
    dateTo = null,
    orderRegKey = 0,
    customerFullName = null,
  }) => {
    const beginSql = `
SELECT
    _company_.public.order_registration.order_reg_key                                                             ,
    concat(_company_.public.customers.first_name, ' ', _company_.public.customers.cust_name) AS customer_full_name,
    _company_.public.order_registration.discharge_date                                                            ,
    _company_.public.order_registration.proj_key                                                                  ,
    _company_.public.mix_design_title.md_title                                                                    ,
    _company_.public.bills.bill_key                                                                               ,
    COALESCE(sum(_company_.public.loads.load_cube), 0)               AS sum_load_cube                                           ,
    COALESCE((sum(_company_.public.loads.discharge_amount))/1000, 0) AS sum_discharge_amount                                    ,
    _company_.public.firm_prods.prod_key                                                                                        ,
    count(_company_.public.loads.load_key) AS counts_loads                                                                      ,
    _company_.public.mix_design_detail.amount
FROM
    _company_.public.order_registration
LEFT JOIN
    _company_.public.customers
ON
    _company_.public.order_registration.customer_key = _company_.public.customers.customer_key
LEFT JOIN
    _company_.public.mix_design_title
ON
    _company_.public.order_registration.md_key = _company_.public.mix_design_title.md_key
LEFT JOIN
    _company_.public.mix_design_detail
ON
    _company_.public.order_registration.md_key = _company_.public.mix_design_detail.md_key
LEFT JOIN
    _company_.public.loads
ON
    _company_.public.order_registration.order_reg_key = _company_.public.loads.order_reg_key
LEFT JOIN
    _company_.public.firm_prods
ON
    _company_.public.mix_design_detail.ware_code = _company_.public.firm_prods.firm_prod_key
LEFT JOIN
    _company_.public.bills
ON
    _company_.public.order_registration.order_reg_key = _company_.public.bills.order_reg_key
AND
    _company_.public.bills.fact_type != 239
WHERE
    ${
      dateFrom
        ? `"_company_"."public"."order_registration"."discharge_date" >= from_iso8601_timestamp('${dateFrom}')`
        : "TRUE"
    }
AND     ${
      dateTo
        ? `"_company_"."public"."order_registration"."discharge_date" <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }
AND     ${
      orderRegKey
        ? `"_company_"."public"."order_registration"."order_reg_key" = ${orderRegKey}`
        : "TRUE"
    }
GROUP BY
    _company_.public.order_registration.order_reg_key ,
    _company_.public.customers.first_name             ,
    _company_.public.customers.cust_name              ,
    _company_.public.order_registration.discharge_date,
    _company_.public.order_registration.proj_key      ,
    _company_.public.mix_design_title.md_title        ,
    _company_.public.mix_design_detail.amount         ,
    _company_.public.bills.bill_key                   ,
    _company_.public.firm_prods.prod_key
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const finalSql = `
SELECT
    sub_query.order_reg_key                 ,
    sub_query.bill_key                      ,
    sub_query.customer_full_name            ,
    sub_query.discharge_date                ,
    "senaam"."public"."projects"."proj_name",
    sub_query.md_title                      ,
    round(sub_query.sum_load_cube,3)        AS sum_load_cube  ,
    round(sub_query.sum_discharge_amount,3) AS sum_discharge_amount  ,
    sub_query.counts_loads                  ,
    COALESCE(SUM(
            CASE
            WHEN
                    senaam.public.products.prod_type2 = 361
            THEN
                    (round((sub_query.sum_load_cube * sub_query.amount)/1000, 3))
            ELSE
                    0
            END), 0) AS gravel,
    COALESCE(SUM(
            CASE
            WHEN
                    senaam.public.products.prod_type2 = 365
            THEN
                    (round((sub_query.sum_load_cube * sub_query.amount)/1000, 3))
            ELSE
                    0
            END), 0) AS cement,
    COALESCE(SUM(
            CASE
            WHEN
                    senaam.public.products.prod_type2 = 362
            THEN
                    (round((sub_query.sum_load_cube * sub_query.amount)/1000, 3))
            ELSE
                    0
            END), 0) AS sand,
    COALESCE(SUM(
            CASE
            WHEN
                    senaam.public.products.prod_type2 = 363
            THEN
                    (round((sub_query.sum_load_cube * sub_query.amount)/1000, 3))
            ELSE
                    0
            END), 0) AS water,
    COALESCE(SUM(
            CASE
            WHEN
                    senaam.public.products.prod_type2 = 367
            THEN
                    (round((sub_query.sum_load_cube * sub_query.amount)/1000, 3))
            ELSE
                    0
            END), 0) AS admixture
FROM
    ( ${queryAllCompany} ) AS sub_query
LEFT JOIN
    "senaam"."public"."products"
ON
    "sub_query"."prod_key" = "senaam"."public"."products"."prod_key"
LEFT JOIN
    "senaam"."public"."general" AS general_products_prod_type2
ON
    "senaam"."public"."products"."prod_type2" = "general_products_prod_type2"."code"
LEFT JOIN
    "senaam"."public"."projects"
ON
    "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"
WHERE
    ${
      customerFullName
        ? `"sub_query"."customer_full_name" LIKE '%${customerFullName}%'`
        : "TRUE"
    }
GROUP BY
    sub_query.order_reg_key                 ,
    sub_query.customer_full_name            ,
    sub_query.discharge_date                ,
    "senaam"."public"."projects"."proj_name",
    sub_query.md_title                      ,
    sub_query.sum_load_cube                 ,
    sub_query.sum_discharge_amount          ,
    sub_query.bill_key                      ,
    sub_query.counts_loads
 `;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش اکسل فروش رسمی و غیر رسمی مصالح
  excelSalesMaterials: async ({
    orderBy = null,
    firmName = "",
    dateFrom = null,
    dateTo = null,
    officialFactType = false,
    unofficialFactType = false,
  }) => {
    const beginSql = `
SELECT
    _company_.public.factor_reports_view.*
FROM
    _company_.public.factor_reports_view
WHERE
    ${
      dateFrom
        ? `"_company_"."public"."factor_reports_view"."bill_date" >= from_iso8601_timestamp('${dateFrom}')`
        : "TRUE"
    }
AND     ${
      dateTo
        ? `"_company_"."public"."factor_reports_view"."bill_date" <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }
AND     ${
      officialFactType
        ? `"_company_"."public"."factor_reports_view"."fact_no" != 0`
        : "TRUE"
    }
AND     ${
      unofficialFactType
        ? `"_company_"."public"."factor_reports_view"."fact_no" = 0`
        : "TRUE"
    }
`;

    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const finalSqlSorted = module.exports.sorter(queryAllCompany, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش اکسل فروش رسمی و غیر رسمی مصالح
  excelEntryMaterials: async ({
    orderBy = null,
    firmName = "",
    dateFrom = null,
    dateTo = null,
  }) => {
    const beginSql = `
    SELECT
        _company_.public.entry_details_entries_customer_product_view.*
    FROM
        _company_.public.entry_details_entries_customer_product_view
    WHERE
        ${
          dateFrom
            ? `"_company_"."public"."entry_details_entries_customer_product_view"."bn_date" >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
    AND     ${
      dateTo
        ? `"_company_"."public"."entry_details_entries_customer_product_view"."bn_date" <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const finalSqlSorted = module.exports.sorter(queryAllCompany, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش اکسل تفصیلی میکسرها
  excelTruckMixer: async ({
    firmName = "",
    orderBy = null,
    dateFrom = null,
    dateTo = null,
    customerFullName = null,
    projectName = null,
    projectAddress = null,
    driverName = null,
    mixerPlate = null,
    loadReturnType = null,
  }) => {
    const beginSql = `
SELECT
    _company_.public.loads.load_key                                                                                               ,
    _company_.public.loads.order_reg_key                                                                                          ,
    _company_.public.loads.loading_date                                                                                           ,
    TRIM(BOTH FROM CONCAT_WS(' ', _company_.public.customers.first_name, _company_.public.customers.cust_name)) AS customer_full_name,
    round(_company_.public.loads.load_cube,3) AS load_cube                                                                        ,
    _company_.public.order_registration.compressive_strength                                                                      ,
    _company_.public.loads.truck_key                                                                                              ,
    CONCAT(_company_.public.loads.pelak_no, ' ', _company_.public.loads.pelak_seri) AS pelak                                      ,
    _company_.public.loads.driver_key                                                                                             ,
    _company_.public.loads.truck_empty_w                                                                                          ,
    _company_.public.loads.truck_full_w                                                                                           ,
    _company_.public.loads.discharge_amount                                                                                       ,
    _company_.public.loads.proj_key                                                                                               ,
    _company_.public.loads.returned_type                                                                                          ,
    TRIM(BOTH FROM CONCAT_WS(' ', _company_.public.drivers.driver_fname, _company_.public.drivers.driver_lname)) AS driver_name      ,
    _company_.public.drivers.driver_mobile
FROM
    _company_.public.loads
LEFT JOIN
    _company_.public.order_registration
ON
    _company_.public.loads.order_reg_key = _company_.public.order_registration.order_reg_key
LEFT JOIN
    _company_.public.ps_details
ON
    _company_.public.order_registration.ps_detail_key = _company_.public.ps_details.ps_detail_key
LEFT JOIN
    _company_.public.pre_sale
ON
    _company_.public.ps_details.pre_sale_key = _company_.public.pre_sale.pre_sale_key
LEFT JOIN
    _company_.public.customers
ON
    _company_.public.pre_sale.customer_key = _company_.public.customers.customer_key
LEFT JOIN
    _company_.public.drivers
ON
    _company_.public.loads.driver_key = _company_.public.drivers.driver_key
 
WHERE
        ${
          dateFrom
            ? `"_company_"."public"."loads"."loading_date" >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
    AND     ${
      dateTo
        ? `"_company_"."public"."loads"."loading_date" <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }
      `;

    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const finalSql = `
SELECT
    sub_query.load_key                         ,
    sub_query.order_reg_key                    ,
    sub_query.loading_date                     ,
    sub_query.customer_full_name               ,
    sub_query.load_cube                        ,
    sub_query.compressive_strength             ,
    sub_query.truck_key                        ,
    sub_query.pelak                            ,
    sub_query.driver_key                       ,
    sub_query.truck_empty_w                    ,
    sub_query.truck_full_w                     ,
    sub_query.discharge_amount                 ,
    sub_query.proj_key                         ,
    sub_query.returned_type                    ,
    sub_query.driver_name                      ,
    sub_query.driver_mobile                    ,
    "senaam"."public"."projects"."proj_name"   ,
    "senaam"."public"."projects"."proj_address",
    "general_returned_type".description as returned_type_name
FROM
    ( ${queryAllCompany} ) AS sub_query
LEFT JOIN
    "senaam"."public"."projects"
ON
    "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"
LEFT JOIN
    "senaam"."public"."general" AS general_returned_type
ON
    "sub_query"."returned_type" = "general_returned_type"."code"
WHERE
    ${
      customerFullName
        ? `"sub_query"."customer_full_name" LIKE '%${customerFullName}%'`
        : "TRUE"
    }
AND     ${
      projectName
        ? `"senaam"."public"."projects"."proj_name" LIKE '%${projectName}%'`
        : "TRUE"
    }
AND     ${
      projectAddress
        ? `"senaam"."public"."projects"."proj_address" LIKE '%${projectAddress}%'`
        : "TRUE"
    }
AND     ${
      driverName ? `"sub_query.driver_name" LIKE '%${driverName}%'` : "TRUE"
    }
AND     ${mixerPlate ? `"sub_query.pelak" LIKE '%${mixerPlate}%'` : "TRUE"}
AND     ${
      loadReturnType
        ? `"sub_query.returned_type" = ${parseInt(loadReturnType, 10)}`
        : "TRUE"
    }
   `;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش اکسل تجمیعی میکسرها
  excelTruckMixerAggregate: async ({
    firmName = "",
    orderBy = null,
    dateFrom = null,
    dateTo = null,
    plate = null,
    owner = null,
  }) => {
    const beginSql = `
SELECT
    _company_.public.loads.truck_key                                                                          ,
    MAX(_company_.public.loads.loading_date)                                        AS last_loading_date      ,
    CONCAT(_company_.public.loads.pelak_no, ' ', _company_.public.loads.pelak_seri) AS pelak                  ,
    round(SUM(_company_.public.loads.discharge_amount),3)                           AS total_discharge_amount ,
    round(SUM(_company_.public.loads.load_cube),3)                                  AS total_load_cube        ,
    count(_company_.public.loads.load_key)                                          as count_loads
FROM
    _company_.public.loads
LEFT JOIN
    _company_.public.firm_trucks
ON
    _company_.public.firm_trucks.truck_key = _company_.public.loads.truck_key
where
    loads.discharge_amount > 0
AND     ${
      dateFrom
        ? `"_company_"."public"."loads"."loading_date" >= from_iso8601_timestamp('${dateFrom}')`
        : "TRUE"
    }
AND     ${
      dateTo
        ? `"_company_"."public"."loads"."loading_date" <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }
GROUP BY
    _company_.public.loads.truck_key ,
    _company_.public.loads.pelak_no  ,
    _company_.public.loads.pelak_seri
 `;

    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const finalSql = `
 SELECT
    sub_query.truck_key                        ,
    sub_query.pelak                            ,
    sub_query.total_discharge_amount           ,
    sub_query.total_load_cube                  ,
    sub_query.count_loads                      ,
    sub_query.last_loading_date                ,
    "senaam"."public"."firms"."firm_name"      
FROM
    ( ${queryAllCompany} ) AS sub_query
LEFT JOIN
    "senaam"."public"."trucks"
ON
    "sub_query"."truck_key" = "senaam"."public"."trucks"."truck_key"
LEFT JOIN
    "senaam"."public"."firms"
ON
    "senaam"."public"."trucks"."firm_key" = "senaam"."public"."firms"."firm_key"
WHERE
    ${
      owner ? `"senaam"."public"."firms"."firm_name" LIKE '%${owner}%'` : "TRUE"
    }
AND     ${plate ? `"sub_query.pelak" LIKE '%${plate}%'` : "TRUE"}
   `;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش اکسل مصرف مواد اولیه بر اساس اطلاعات بچینگ به تفکیک برنامه تحویل
  excelConsumeRawMaterialsByOrderReg: async ({
    firmName = "",
    orderBy = null,
    dateFrom = null,
    dateTo = null,
    customerFullName = null,
    projectName = null,
  }) => {
    const beginSql = `    
SELECT
_company_.public.order_registration.order_reg_key                                                                    ,
_company_.public.order_registration.discharge_date                                                                   ,
COALESCE(ROUND(SUM(_company_.public.loads.shen     * _company_.public.loads.load_cube) / 1000, 2), 0) AS total_shen        ,
COALESCE(ROUND(SUM(_company_.public.loads.maseh    * _company_.public.loads.load_cube) / 1000, 2), 0) AS total_maseh       ,
COALESCE(ROUND(SUM(_company_.public.loads.ab       * _company_.public.loads.load_cube) / 1000, 2), 0) AS total_ab          ,
COALESCE(ROUND(SUM(_company_.public.loads.siman    * _company_.public.loads.load_cube) / 1000, 2), 0) AS total_siman       ,
COALESCE(ROUND(SUM(_company_.public.loads.filler   * _company_.public.loads.load_cube) / 1000, 2), 0) AS total_filler      ,
COALESCE(ROUND(SUM(_company_.public.loads.afzodani * _company_.public.loads.load_cube) / 1000, 2), 0) AS total_afzodani    ,
CONCAT(_company_.public.customers.first_name, ' ', _company_.public.customers.cust_name)            AS customer_full_name,
_company_.public.pre_sale.proj_key                                                                                       ,
_company_.public.firm_prods.ware_name
FROM
_company_.public.order_registration
LEFT JOIN
_company_.public.loads
ON
_company_.public.loads.order_reg_key = _company_.public.order_registration.order_reg_key
LEFT JOIN
_company_.public.ps_details
ON
_company_.public.ps_details.ps_detail_key = _company_.public.order_registration.ps_detail_key
LEFT JOIN
_company_.public.pre_sale
ON
_company_.public.pre_sale.pre_sale_key = _company_.public.ps_details.pre_sale_key
LEFT JOIN
_company_.public.customers
ON
_company_.public.customers.customer_key = _company_.public.pre_sale.customer_key
LEFT JOIN
_company_.public.firm_prods
ON
_company_.public.firm_prods.firm_prod_key = _company_.public.ps_details.product_key
where   ${
      dateFrom
        ? `"_company_"."public"."order_registration"."discharge_date" >= from_iso8601_timestamp('${dateFrom}')`
        : "TRUE"
    }
AND     ${
      dateTo
        ? `"_company_"."public"."order_registration"."discharge_date" <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }
GROUP BY
_company_.public.order_registration.order_reg_key ,
_company_.public.order_registration.discharge_date,
_company_.public.customers.first_name             ,
_company_.public.customers.cust_name              ,
_company_.public.pre_sale.proj_key                ,
_company_.public.firm_prods.ware_name
`;

    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const finalSql = `
SELECT
    sub_query.order_reg_key      ,
    sub_query.discharge_date     ,
    sub_query.total_shen         ,
    sub_query.total_maseh        ,
    sub_query.total_ab           ,
    sub_query.total_siman        ,
    sub_query.total_filler       ,
    sub_query.total_afzodani     ,
    sub_query.customer_full_name ,
    sub_query.ware_name          ,
    "senaam"."public"."projects"."proj_name"
FROM
    ( ${queryAllCompany} ) AS sub_query
LEFT JOIN
    "senaam"."public"."projects"
ON
    "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"
WHERE
    ${
      customerFullName
        ? `"sub_query"."customer_full_name" LIKE '%${customerFullName}%'`
        : "TRUE"
    }
AND     ${
      projectName
        ? `"senaam"."public"."projects"."proj_name" LIKE '%${projectName}%'`
        : "TRUE"
    }
       `;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);
    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش اکسل وجه دریافتی از مشتری
  excelReceivePaymentCustomer: async ({
    firmName = "",
    orderBy = "",
    dateFrom = null,
    dateTo = null,
    customerKey = null,
    dateFilterType = "",
    paymentType = null,
    paymentAmount = null,
    paymentStatus = null,
    paymentBank = null,
  }) => {
    const beginSql = `
    SELECT
        _company_.public.receive_payment_general_customer_view.*
    FROM
        _company_.public.receive_payment_general_customer_view
    WHERE
        "_company_"."public"."receive_payment_general_customer_view"."deleted_at" IS NULL
    AND
        ${
          dateFrom
            ? `"_company_"."public"."receive_payment_general_customer_view"."${dateFilterType}" >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
    AND     ${
      dateTo
        ? `"_company_"."public"."receive_payment_general_customer_view"."${dateFilterType}" <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }

    AND     ${
      customerKey
        ? `"_company_"."public"."receive_payment_general_customer_view"."customer_key" = ${customerKey}`
        : "TRUE"
    }
    
      AND     ${
        paymentType
          ? `"_company_"."public"."receive_payment_general_customer_view"."payment_type" = ${paymentType}`
          : "TRUE"
      }
    
      AND     ${
        paymentAmount
          ? `"_company_"."public"."receive_payment_general_customer_view"."payment_amount" = ${paymentAmount}`
          : "TRUE"
      }
    
      AND     ${
        paymentStatus
          ? `"_company_"."public"."receive_payment_general_customer_view"."payment_status" = ${paymentStatus}`
          : "TRUE"
      }
    
      AND     ${
        paymentBank
          ? `"_company_"."public"."receive_payment_general_customer_view"."bank" = ${paymentBank}`
          : "TRUE"
      }
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const finalSqlSorted = module.exports.sorter(queryAllCompany, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * اس ام اس لینک نظرسنجی برای مشتری
  sendSmsRatingToCustomer: async ({ firmName = "" }) => {
    const finalSql = `
select
    senaam.public.firms.firm_key,
    senaam.public.firms.firm_name
from
    senaam.public.firms
where
    senaam.public.firms.firm_name_e = '${firmName}'
`;
    const result = await trino(finalSql);
    return result;
  },

  // * گزارش اکسل ورود خروج مواد اولیه
  excelRawMaterialsInOut: async ({
    firmName = "",
    orderBy = "",
    dateFrom = null,
    dateTo = null,
    pelakNo = null,
    billNo = null,
    bringerName = null,
    producerFirm = null,
    sellerKey = null,
    wareCode = null,
  }) => {
    const beginSql = `
SELECT
        en.permit_key                               ,
        en.entry_date                               ,
        en.deliver_type                             ,
        en.bringer_name                             ,
        en.bringer_mobile                           ,
        en.pelak_no                                 ,
        en.pelak_serial                             ,
        en.truck_empty                              ,
        en.truck_full                               ,
        en.road_bill_no                             ,
        en.bill_no                                  ,
        en.description                              ,
        en.registrar                                ,
        en.bn_date                                  ,
        en.bn_truck_empty                           ,
        en.bn_truck_full                            ,
        en.transporter                              ,
        en.deleted_at                               ,
        en.created_at                               ,
        en.updated_at                               ,
        transporter.mobile                                                     AS transporter_mobile    ,
        CONCAT(transporter.first_name, ' ', transporter.cust_name)             AS transporter_name      ,
        CONCAT(CAST(en.pelak_no AS varchar), CAST(en.pelak_serial AS varchar)) AS full_pelak            ,
        g1.description                                                         AS deliver_type_desc     ,
        ed.entry_key                                                           AS ed_entry_key          ,
        ed.permit_key                                                          AS ed_permit_key         ,
        ed.contract_detail_key                                                 AS ed_contract_detail_key,
        ed.ware_code                                                           AS ed_ware_code          ,
        ed.quantity                                                            AS ed_quantity           ,
        ed.unit                                                                AS ed_unit               ,
        ed.unit_price                                                          AS ed_unit_price         ,
        ed.entry_type                                                          AS ed_entry_type         ,
        ed.outgo_key                                                           AS ed_outgo_key          ,
        ed.registrar                                                           AS ed_registrar          ,
        ed.confirm_date                                                        AS ed_confirm_date       ,
        ed.deleted_at                                                          AS ed_deleted_at         ,
        ed.created_at                                                          AS ed_created_at         ,
        ed.updated_at                                                          AS ed_updated_at         ,
        fp.ware_name                                                           AS fp_prod_name          ,
        firms.firm_name                                                        AS firm_name             ,
        firms.first_name                                                       AS firm_first_name       ,
        seller.customer_key                                                    AS seller                ,
        seller.mobile                                                          AS seller_mobile         ,
        CONCAT(seller.first_name, ' ', seller.cust_name)                       AS seller_full_name
FROM
        _company_.public.entries en
LEFT JOIN
        _company_.public."general" g1
ON
        g1.code = en.deliver_type
LEFT JOIN
        _company_.public.entry_details ed
ON
        ed.permit_key = en.permit_key
LEFT JOIN
        _company_.public.customers seller
ON
        seller.customer_key = ed.seller
LEFT JOIN
        _company_.public.firm_prods fp
ON
        ed.ware_code = fp.firm_prod_key
LEFT JOIN
        _company_.public.products prod
ON
        fp.prod_key = prod.prod_key
LEFT JOIN
        _company_.public.firms firms
ON
        firms.firm_key = fp.producer_firm_key
LEFT JOIN
        _company_.public.customers transporter
ON
        transporter.customer_key = en.transporter
WHERE
        en.deleted_at IS NULL
AND     ${
      dateFrom
        ? `en.entry_date >= from_iso8601_timestamp('${dateFrom}')`
        : "TRUE"
    }
AND     ${
      dateTo ? `en.entry_date <= from_iso8601_timestamp('${dateTo}')` : "TRUE"
    }
AND     ${pelakNo ? `en.pelak_no LIKE '%${pelakNo}%'` : "TRUE"}
AND     ${billNo ? `en.bill_no = '${billNo}'` : "TRUE"}
AND     ${bringerName ? `en.bringer_name LIKE '%${bringerName}%'` : "TRUE"}
AND     ${wareCode ? `ed.ware_code = ${wareCode}` : "TRUE"}
AND     ${sellerKey ? `seller.customer_key = ${sellerKey}` : "TRUE"}
AND     ${producerFirm ? `fp.producer_firm_key = ${producerFirm}` : "TRUE"}
`;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const finalSqlSorted = module.exports.sorter(queryAllCompany, orderBy);
    const result = await trino(finalSqlSorted);

    return result;
  },
};
