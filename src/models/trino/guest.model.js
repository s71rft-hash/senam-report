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

  // * گزارش مصرف مواد اولیه امروز از تمام کارخانه ها (گزارش صفحه اصلی)
  consumeRawMaterials: async ({ dateFrom = null }) => {
    const beginSql = `
    SELECT
    _company_.public.firm_prods.prod_key ,
    _company_.public.loads.loading_date  ,
    ((_company_.public.loads.load_cube * _company_.public.mix_design_detail.amount)/ 1000) AS amount_consume
FROM
    _company_.public.loads
LEFT JOIN
    _company_.public.order_registration
ON
    _company_.public.loads.order_reg_key = _company_.public.order_registration.order_reg_key
LEFT JOIN
    _company_.public.mix_design_detail
ON
    _company_.public.order_registration.md_key = _company_.public.mix_design_detail.md_key
LEFT JOIN
    _company_.public.firm_prods
ON
    _company_.public.mix_design_detail.ware_code = _company_.public.firm_prods.firm_prod_key
AND     "_company_"."public"."firm_prods"."prod_key" != 0
where   
_company_."public"."loads"."loading_date" >  from_iso8601_timestamp('${dateFrom}') 
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    ROUND(SUM("sub_query"."amount_consume"), 2) AS sum_amount_consume ,
    "senaam"."public"."products"."prod_type2"   AS prod_type          ,
    "general_products_prod_type2"."description" AS prod_type_name
FROM
    ( ${queryAllCompany} ) AS sub_query
left join
    "senaam"."public"."products"
on
    "sub_query"."prod_key" = "senaam"."public"."products"."prod_key"
left join
    "senaam"."public"."general" as general_products_prod_type2
on
    "senaam"."public"."products"."prod_type2" = "general_products_prod_type2"."code"
where
    "senaam"."public"."products"."prod_type2"     = 365
OR     "senaam"."public"."products"."prod_type2" = 362
OR      "senaam"."public"."products"."prod_type2" = 361
GROUP BY
    "senaam"."public"."products"."prod_name" ,
    "senaam"."public"."products"."prod_type2",
    "general_products_prod_type2"."description"
`;

    const finalSqlSorted = module.exports.sorter(finalSql, {
      sum_amount_consume: -1,
    });
    const result = await trino(finalSqlSorted);

    return result;
  },

  // * لیست آخرین پروژه های امروز در سامانه به همراه با نام کارخانه
  companiesProjects: async ({ dateFrom = null }) => {
    const beginSql = `
SELECT
    _company_."public"."order_registration"."proj_key" ,
    _company_."public"."firm_prods"."prod_key"         ,
    _company_."public"."order_registration"."additive1",
    _company_."public"."order_registration"."created_at"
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
    _company_.public.firm_prods
ON
    _company_.public.ps_details.product_key = _company_.public.firm_prods.firm_prod_key
where
    _company_."public"."loads"."loading_date" >= from_iso8601_timestamp('${dateFrom}')
GROUP BY
    _company_."public"."order_registration".order_reg_key ,
    _company_."public"."order_registration".proj_key      ,
    _company_."public"."order_registration".additive1     ,
    _company_."public"."order_registration"."created_at"  ,
    _company_."public"."firm_prods".prod_key
`;

    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    "senaam"."public"."projects"."proj_unique_id" AS kosher_code ,
    "senaam"."public"."products"."prod_name" AS prod_name ,
    "sub_query"."additive1",
    "sub_query"."created_at"

FROM
    ( ${queryAllCompany} ) AS sub_query
left join
    "senaam"."public"."projects"
on
    "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"
left join
    "senaam"."public"."products"
on
    "sub_query"."prod_key" = "senaam"."public"."products"."prod_key"
`;

    const finalSqlSorted = module.exports.sorter(finalSql, {
      "sub_query.created_at": -1,
    });

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * نمایش اطلاعات پروژه با کد نوسازی
  projectInfo: async ({ dateFrom = null }) => {
    const beginSql = `
    SELECT
        _company_."public"."order_registration"."proj_key" ,
        _company_."public"."order_registration"."created_at"  ,
        _company_."public"."order_registration"."firms"
    FROM
    _company_.public.order_registration
        
    where    
    _company_."public"."order_registration"."discharge_date" >=  from_iso8601_timestamp('${dateFrom}') 
    `;

    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
    SELECT
        "senaam"."public"."projects"."proj_name" AS project_name ,
        "senaam"."public"."firms"."firm_name"    AS firm_name
    FROM
        ( ${queryAllCompany} ) AS sub_query
    left join
        "senaam"."public"."projects"
    on
        "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"
    left join
        "senaam"."public"."firms"
    on
        "sub_query"."firms" = "senaam"."public"."firms"."firm_key"
    `;

    const finalSqlSorted = module.exports.sorter(finalSql, {
      "sub_query.created_at": -1,
    });

    const result = await trino(finalSqlSorted);

    return result;
  },
};
