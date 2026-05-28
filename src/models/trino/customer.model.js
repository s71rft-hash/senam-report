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

  // * گزارش لیست کارخانه ها و مقدار بتن ریزی مشتری قرارداد و پیش فروش داشته است
  amountsCompaniesHavePreSale: async ({
    orderBy = null,
    customerNationalCode = "",
  }) => {
    const beginSql = `
SELECT 
_company_.public.order_registration.firms as firm_key,
COUNT(_company_.public.loads.load_key) as sum_count_load,
SUM(_company_.public.loads.discharge_amount) AS sum_discharge_amount,
SUM(_company_.public.loads.load_cube) AS sum_load_cube,
MAX(_company_.public.order_registration.created_at) AS last_pre_sale_date

FROM _company_.public.customers 
RIGHT JOIN
_company_.public.pre_sale  
ON
_company_.public.pre_sale.customer_key  = _company_.public.customers.customer_key 
LEFT JOIN _company_.public.ps_details ON _company_.public.ps_details.pre_sale_key = _company_.public.pre_sale.pre_sale_key 
LEFT JOIN
_company_.public.order_registration  
ON
_company_.public.order_registration.ps_detail_key  = _company_.public.pre_sale.pre_sale_key 
LEFT JOIN
_company_.public.loads  
ON
_company_.public.loads.order_reg_key  = _company_.public.order_registration.order_reg_key  

WHERE _company_.public.customers.id_no = '${customerNationalCode}'

GROUP BY
_company_.public.order_registration.firms
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `


SELECT
    sub_query.firm_key as firm_key,
    ROUND(SUM("sub_query"."sum_discharge_amount"),2) AS sum_discharge_amount,
    ROUND(SUM("sub_query"."sum_load_cube")) AS sum_load_cube,
    SUM("sub_query"."sum_count_load") as sum_count_load,
    MAX("sub_query"."last_pre_sale_date") as last_pre_sale_date,
    "senaam"."public"."firms"."firm_name" as firm_name,
    "senaam"."public"."firms"."first_name" as first_name,
    "senaam"."public"."firms"."id_no" as id_no
FROM
    (
      ${queryAllCompany}
    ) AS sub_query
    left join "senaam"."public"."firms" on "sub_query"."firm_key" = "senaam"."public"."firms"."firm_key"
    GROUP BY
    "sub_query"."firm_key",
    "senaam"."public"."firms"."firm_name" ,
    "senaam"."public"."firms"."first_name" ,
    "senaam"."public"."firms"."id_no"
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش لیست پروژه ها و مقدار بتن ریزی مشتری که در یک کارخانه داشته است
  amountsProjectsHavePreSale: async ({
    orderBy = null,
    firmKey = 0,
    customerNationalCode = "",
  }) => {
    const beginSql = `
  SELECT 
  _company_.public.order_registration.firms as firm_key,
  COUNT(_company_.public.loads.load_key) as sum_count_load,
  SUM(_company_.public.loads.discharge_amount) AS sum_discharge_amount,
  SUM(_company_.public.loads.load_cube) AS sum_load_cube,
  MAX(_company_.public.order_registration.created_at) AS last_pre_sale_date,
  _company_.public.pre_sale.proj_key
  
  FROM _company_.public.customers 
  RIGHT JOIN
  _company_.public.pre_sale  
  ON
  _company_.public.pre_sale.customer_key  = _company_.public.customers.customer_key 
  LEFT JOIN _company_.public.ps_details ON _company_.public.ps_details.pre_sale_key = _company_.public.pre_sale.pre_sale_key 
  LEFT JOIN
  _company_.public.order_registration  
  ON
  _company_.public.order_registration.ps_detail_key  = _company_.public.pre_sale.pre_sale_key 
  LEFT JOIN
  _company_.public.loads  
  ON
  _company_.public.loads.order_reg_key  = _company_.public.order_registration.order_reg_key  
  
  WHERE _company_.public.customers.id_no = '${customerNationalCode}'
  AND
  _company_.public.order_registration.firms = ${firmKey}
  
  GROUP BY
  _company_.public.order_registration.firms,
  _company_.public.pre_sale.proj_key
      `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
  SELECT
      sub_query.firm_key as firm_key,
      ROUND(SUM("sub_query"."sum_discharge_amount"),2) AS sum_discharge_amount,
      ROUND(SUM("sub_query"."sum_load_cube")) AS sum_load_cube,
      SUM("sub_query"."sum_count_load") as sum_count_load,
      MAX("sub_query"."last_pre_sale_date") as last_pre_sale_date,
      "senaam"."public"."firms"."firm_name" as firm_name,
      "senaam"."public"."firms"."first_name" as first_name,
      "senaam"."public"."firms"."id_no" as id_no,
      sub_query.proj_key as proj_key,
      "senaam"."public"."projects".proj_name as proj_name,
      "senaam"."public"."projects".proj_address as proj_address,
      "senaam"."public"."projects".proj_code as proj_code
  FROM
      (
        ${queryAllCompany}
      ) AS sub_query
      left join "senaam"."public"."firms" on "sub_query"."firm_key" = "senaam"."public"."firms"."firm_key"
      left join "senaam"."public"."projects" on "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"
      GROUP BY
      "sub_query"."firm_key",
      "sub_query"."proj_key",
      "senaam"."public"."firms"."firm_name" ,
      "senaam"."public"."firms"."first_name" ,
      "senaam"."public"."firms"."id_no",
      "senaam"."public"."projects".proj_name,
      "senaam"."public"."projects".proj_address,
      "senaam"."public"."projects".proj_code
      `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش لیست سفارش ها و مقدار بتن ریزی مشتری که از یک کارخانه در یک پروژه داشته است
  amountsOrderRegHavePreSale: async ({
    orderBy = null,
    firmKey = 0,
    projectKey = "",
    customerNationalCode = "",
  }) => {
    const beginSql = `
    SELECT 
    _company_.public.order_registration.firms as firm_key,
    COUNT(_company_.public.loads.load_key) as sum_count_load,
    SUM(_company_.public.loads.discharge_amount) AS sum_discharge_amount,
    SUM(_company_.public.loads.load_cube) AS sum_load_cube,
    MAX(_company_.public.order_registration.created_at) AS last_pre_sale_date,
    _company_.public.pre_sale.proj_key,
    _company_.public.order_registration.order_reg_key,
    _company_.public.order_registration.discharge_date,
    _company_.public.ps_details.product_key,
    CASE
    WHEN
            _company_.public.bills.order_reg_key IS NOT NULL
    THEN
            TRUE
    ELSE
            FALSE
    END AS has_bill
    
    
    FROM _company_.public.customers 
    RIGHT JOIN
    _company_.public.pre_sale  
    ON
    _company_.public.pre_sale.customer_key  = _company_.public.customers.customer_key 
    LEFT JOIN _company_.public.ps_details ON _company_.public.ps_details.pre_sale_key = _company_.public.pre_sale.pre_sale_key 
    LEFT JOIN
    _company_.public.order_registration  
    ON
    _company_.public.order_registration.ps_detail_key  = _company_.public.ps_details.ps_detail_key 
    LEFT JOIN
    _company_.public.loads  
    ON
    _company_.public.loads.order_reg_key  = _company_.public.order_registration.order_reg_key  

    LEFT JOIN
    _company_.public.bills  
    ON
    _company_.public.order_registration.order_reg_key  = _company_.public.bills.order_reg_key  
    
    WHERE _company_.public.customers.id_no = '${customerNationalCode}'
    AND
    _company_.public.order_registration.firms = ${firmKey}
    AND
    _company_.public.pre_sale.proj_key =  CAST('${projectKey}' AS uuid)  
    GROUP BY
    _company_.public.order_registration.firms,
    _company_.public.pre_sale.proj_key,
    _company_.public.order_registration.discharge_date,
    _company_.public.order_registration.order_reg_key,
    _company_.public.ps_details.product_key,
    _company_.public.bills.order_reg_key

        `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
    SELECT
        sub_query.firm_key as firm_key,
        ROUND(SUM("sub_query"."sum_discharge_amount"),2) AS sum_discharge_amount,
        ROUND(SUM("sub_query"."sum_load_cube")) AS sum_load_cube,
        SUM("sub_query"."sum_count_load") as sum_count_load,
        MAX("sub_query"."last_pre_sale_date") as last_pre_sale_date,
        "senaam"."public"."firms"."firm_name" as firm_name,
        "senaam"."public"."firms"."first_name" as first_name,
        "senaam"."public"."firms"."id_no" as id_no,
        sub_query.proj_key as proj_key,
        sub_query.product_key as product_key,
        sub_query.order_reg_key as order_reg_key,
        sub_query.discharge_date as discharge_date,
        "senaam"."public"."projects".proj_name as proj_name,
        "senaam"."public"."projects".proj_address as proj_address,
        "senaam"."public"."projects".proj_code as proj_code,
        sub_query.has_bill as has_bill
    FROM
        (
          ${queryAllCompany}
        ) AS sub_query
        left join "senaam"."public"."firms" on "sub_query"."firm_key" = "senaam"."public"."firms"."firm_key"
        left join "senaam"."public"."projects" on "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"
        GROUP BY
        "sub_query"."firm_key",
        "sub_query"."has_bill",
        "sub_query"."proj_key",
        "sub_query"."product_key",
        sub_query.order_reg_key,
        sub_query.discharge_date,
        "senaam"."public"."firms"."firm_name" ,
        "senaam"."public"."firms"."first_name" ,
        "senaam"."public"."firms"."id_no",
        "senaam"."public"."projects".proj_name,
        "senaam"."public"."projects".proj_address,
        "senaam"."public"."projects".proj_code
        `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * گزارش لیست بارگیری ها و مقدار آن که مشتری از یک کارخانه در یک پروژه و از یک سفارش داشته است
  amountsLoadsHavePreSale: async ({
    orderBy = null,
    firmKey = 0,
    projectKey = "",
    orderRegKey = "",
    customerNationalCode = "",
  }) => {
    const beginSql = `
      SELECT 
      _company_.public.order_registration.firms as firm_key,
      _company_.public.loads.load_key as load_key,
      _company_.public.loads.discharge_amount AS discharge_amount,
      _company_.public.loads.load_cube AS load_cube,
      _company_.public.order_registration.created_at AS created_at,
      _company_.public.pre_sale.proj_key,
      _company_.public.loads.pelak_no           as pelak_no     ,
      _company_.public.loads.pelak_seri         as pelak_seri   ,
      _company_.public.loads.truck_empty_w      as truck_empty_w,
      _company_.public.loads.truck_full_w       as truck_full_w ,
      _company_.public.loads.discharging_hour   as discharging_hour ,
      _company_.public.loads.truck_key          as truck_key    ,
      _company_.public.drivers.driver_key       as driver_key   ,
      _company_.public.drivers.driver_fname     as driver_fname ,
      _company_.public.drivers.driver_lname     as driver_lname ,
      _company_.public.drivers.driver_mobile    as driver_mobile,
      _company_.public.order_registration.order_reg_key,
      _company_.public.order_registration.discharge_date,
      _company_.public.ps_details.product_key
      
      FROM _company_.public.customers 
      RIGHT JOIN
      _company_.public.pre_sale  
      ON
      _company_.public.pre_sale.customer_key  = _company_.public.customers.customer_key 
      LEFT JOIN _company_.public.ps_details ON _company_.public.ps_details.pre_sale_key = _company_.public.pre_sale.pre_sale_key 
      LEFT JOIN
      _company_.public.order_registration  
      ON
      _company_.public.order_registration.ps_detail_key  = _company_.public.ps_details.ps_detail_key 
      LEFT JOIN
      _company_.public.loads  
      ON
      _company_.public.loads.order_reg_key  = _company_.public.order_registration.order_reg_key  
      LEFT JOIN
        _company_.public.drivers
      ON
      _company_.public.loads.driver_key = _company_.public.drivers.driver_key

      WHERE 
      _company_.public.loads.order_reg_key = ${orderRegKey}
      AND
      _company_.public.order_registration.firms = ${firmKey}
      AND
      _company_.public.pre_sale.proj_key =  CAST('${projectKey}' AS uuid)  
      AND
      _company_.public.customers.id_no = '${customerNationalCode}'
          `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
      SELECT
          sub_query.firm_key as firm_key,
          sub_query.load_key as load_key,
          sub_query.discharge_amount as discharge_amount,
          sub_query.load_cube as load_cube,
          sub_query.created_at as created_at,
          sub_query.proj_key as proj_key,
          sub_query.pelak_no as pelak_no,
          sub_query.pelak_seri as pelak_seri,
          sub_query.truck_full_w as truck_full_w,
          sub_query.discharging_hour as discharging_hour,
          sub_query.truck_empty_w as truck_empty_w,
          sub_query.truck_key as truck_key,
          sub_query.driver_key as driver_key,
          sub_query.driver_fname as driver_fname,
          sub_query.driver_lname as driver_lname,
          sub_query.driver_mobile as driver_mobile,
          sub_query.order_reg_key as order_reg_key,
          sub_query.discharge_date as discharge_date,
          sub_query.product_key as product_key
      FROM
          (
            ${queryAllCompany}
          ) AS sub_query
          left join "senaam"."public"."trucks" on "sub_query"."truck_key" = "senaam"."public"."trucks"."truck_key"
          `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  confirmationSupervisor: async ({
    orderBy = null,
    orderRegKey = null,
    firmKey = null,
    customerNationalCode = null,
  }) => {
    const beginSql = `
select
    _company_.public.order_registration.order_reg_key                                                          ,
    _company_.public.ps_details.ps_detail_key                                                                  ,
    _company_.public.pre_sale.pre_sale_key                                                                     ,
    _company_.public.pre_sale.customer_key                                                                     ,
    _company_.public.pre_sale.proj_key                                                                         ,
    _company_.public.order_registration.firms                                                                  ,
    round(sum(_company_.public.loads.discharge_amount ),3) as sum_discharge_amount                             ,
    round(sum(_company_.public.loads.load_cube ),3)        as sum_load_cube                                    ,
    _company_.public.order_registration."position"                                                             ,
    _company_.public.order_registration.compressive_strength                                                   ,
    _company_.public.order_registration.additive1                                                              ,
    _company_.public.order_registration.discharge_date                                                         ,
    concat(_company_.public.customers.first_name, ' ', _company_.public.customers.cust_name) AS customer_full_name,
    concat(advisor.first_name, ' ', advisor.cust_name)                                 AS advisor_full_name ,
    _company_.public.customers.mobile                                                     as customer_mobile   ,
    _company_.public.customers.id_no                                                      as owner_id_no       ,
    advisor.id_no                                                                         as advisor_id_no
FROM
    _company_.public.order_registration
left join
    _company_.public.ps_details
on
    _company_.public.ps_details.ps_detail_key = _company_.public.order_registration.ps_detail_key
left join
    _company_.public.pre_sale
on
    _company_.public.pre_sale.pre_sale_key = _company_.public.ps_details.pre_sale_key
left join
    _company_.public.loads
on
    _company_.public.loads.order_reg_key = _company_.public.order_registration.order_reg_key
left join
    _company_.public.customers
on
    _company_.public.customers.customer_key = _company_.public.pre_sale.customer_key
left join
    _company_.public.customers as advisor
on
    advisor.customer_key = _company_.public.order_registration.advisor

WHERE
    ${
      orderRegKey
        ? `"_company_"."public"."order_registration"."order_reg_key" = ${orderRegKey}`
        : "TRUE"
    }
AND
    _company_.public.order_registration.firms = ${firmKey}
GROUP BY
    _company_.public.order_registration.order_reg_key        ,
    _company_.public.ps_details.ps_detail_key                ,
    _company_.public.pre_sale.pre_sale_key                   ,
    _company_.public.pre_sale.customer_key                   ,
    _company_.public.pre_sale.proj_key                       ,
    _company_.public.order_registration.firms                ,
    _company_.public.order_registration."position"           ,
    _company_.public.order_registration.compressive_strength ,
    _company_.public.order_registration.additive1            ,
    _company_.public.order_registration.discharge_date       ,
    _company_.public.customers.first_name                    ,
    _company_.public.customers.cust_name                     ,
    advisor.first_name                                       ,
    advisor.cust_name                                        ,
    _company_.public.customers.mobile                        ,
    _company_.public.customers.id_no                         ,
    advisor.id_no
`;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    sub_query.*                                 ,
    senaam.public.projects.proj_address         ,
    senaam.public.projects.proj_name            ,
    senaam.public.projects.proj_code            ,
    senaam.public.projects.proj_unique_id       ,
    senaam.public.projects.owner                ,
    position_general.description                ,
    senaam.public.firms.firm_name       

FROM
    (${queryAllCompany}) AS sub_query
LEFT JOIN
    senaam.public.projects
on
    senaam.public.projects.proj_key = sub_query.proj_key
LEFT JOIN
    senaam.public.firms
on
    senaam.public.firms.firm_key = sub_query.firms
LEFT JOIN
    senaam.public.general  as position_general
on
    position_general.code = sub_query.position
WHERE
    sub_query.owner_id_no = '${customerNationalCode}' OR sub_query.advisor_id_no = '${customerNationalCode}' OR senaam.public.projects.owner = '${customerNationalCode}'
`;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },
};
