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

  sumProduceByProduct: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
  }) => {
    const beginSql = `
select
"_company_"."public"."loads"."load_key",
"_company_"."public"."loads"."discharge_amount",
"_company_"."public"."loads"."load_cube",
"_company_"."public"."firm_prods"."prod_key"
from
    "_company_"."public"."loads"
    left join "_company_"."public"."order_registration" on "_company_"."public"."loads"."order_reg_key" = "_company_"."public"."order_registration"."order_reg_key"
    left join "_company_"."public"."ps_details" on "_company_"."public"."order_registration"."ps_detail_key" = "_company_"."public"."ps_details"."ps_detail_key"
    left join "_company_"."public"."firm_prods" on "_company_"."public"."ps_details"."product_key" = "_company_"."public"."firm_prods"."firm_prod_key"
where
"_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}') AND from_iso8601_timestamp('${dateTo}')
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    COUNT("sub_query"."load_key") as sum_count_load,
    ROUND(SUM("sub_query"."discharge_amount")) AS sum_discharge_amount,
    ROUND(SUM("sub_query"."load_cube")) AS sum_load_cube,
    "sub_query"."prod_key",
    "senaam"."public"."products"."prod_name"
FROM
    (
      ${queryAllCompany}
    ) AS sub_query
    left join "senaam"."public"."products" on "sub_query"."prod_key" = "senaam"."public"."products"."prod_key"
    GROUP BY
    "sub_query"."prod_key",
    "senaam"."public"."products"."prod_name"
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  sumProduceByCompany: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmKey = null,
  }) => {
    const beginSql = `
    select
    "_company_"."public"."loads"."load_key",
    "_company_"."public"."loads"."discharge_amount",
    "_company_"."public"."loads"."load_cube",
    "_company_"."public"."order_registration"."firms" AS firm_key
from
    "_company_"."public"."loads"
    left join "_company_"."public"."order_registration" on "_company_"."public"."loads"."order_reg_key" = "_company_"."public"."order_registration"."order_reg_key"
    -- left join "_company_"."public"."projects" on "_company_"."public"."loads"."proj_key" = "_company_"."public"."projects"."proj_key"
where
    "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
    AND from_iso8601_timestamp('${dateTo}')
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
COUNT("sub_query"."load_key") as sum_count_load,
ROUND(SUM("sub_query"."discharge_amount")) AS sum_discharge_amount,
ROUND(SUM("sub_query"."load_cube")) AS sum_load_cube,
"sub_query"."firm_key",
    "senaam"."public"."firms"."firm_name",
    "senaam"."public"."firms"."firm_name_e"
FROM
    (
      ${queryAllCompany}
    ) AS sub_query
    left join "senaam"."public"."firms" on "sub_query"."firm_key" = "senaam"."public"."firms"."firm_key"
where 
${firmKey ? `"senaam"."public"."firms"."firm_key" = ${firmKey}` : "TRUE"}
    GROUP BY
    "sub_query"."firm_key",
    "senaam"."public"."firms"."firm_name",
    "senaam"."public"."firms"."firm_name_e"
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  produceProductByCompanies: async ({
    dateFrom = null,
    dateTo = null,
    productKey = null,
    orderBy = null,
  }) => {
    const beginSql = `
    select
    "_company_"."public"."loads"."load_key",
    "_company_"."public"."loads"."discharge_amount",
    "_company_"."public"."loads"."load_cube",
    "_company_"."public"."order_registration"."firms" AS firm_key
from
    "_company_"."public"."loads"
    left join "_company_"."public"."order_registration" on "_company_"."public"."loads"."order_reg_key" = "_company_"."public"."order_registration"."order_reg_key"
    left join "_company_"."public"."ps_details" on "_company_"."public"."order_registration"."ps_detail_key" = "_company_"."public"."ps_details"."ps_detail_key"
    left join "_company_"."public"."firm_prods" on "_company_"."public"."ps_details"."product_key" = "_company_"."public"."firm_prods"."firm_prod_key"
where
    "_company_"."public"."firm_prods"."prod_key" = ${productKey}
    AND "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
    AND from_iso8601_timestamp('${dateTo}')

    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
COUNT("sub_query"."load_key") as sum_count_load,
ROUND(SUM("sub_query"."discharge_amount")) AS sum_discharge_amount,
ROUND(SUM("sub_query"."load_cube")) AS sum_load_cube,
"sub_query"."firm_key" ,
    "senaam"."public"."firms"."firm_name"
FROM
    (
      ${queryAllCompany}
    ) AS sub_query
    left join "senaam"."public"."firms" on "sub_query"."firm_key" = "senaam"."public"."firms"."firm_key"
GROUP BY
    "sub_query"."firm_key",
    "senaam"."public"."firms"."firm_name"
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);
    const result = await trino(finalSqlSorted);

    return result;
  },

  produceCompanyByProducts: async ({
    firmKey = null,
    dateFrom = null,
    dateTo = null,
    orderBy = null,
  }) => {
    const beginSql = `
    select
    "_company_"."public"."loads"."load_key",
    "_company_"."public"."loads"."discharge_amount",
    "_company_"."public"."loads"."load_cube",
    "_company_"."public"."firm_prods"."prod_key"
from
    "_company_"."public"."loads"
    left join "_company_"."public"."order_registration" on "_company_"."public"."loads"."order_reg_key" = "_company_"."public"."order_registration"."order_reg_key"
    left join "_company_"."public"."ps_details" on "_company_"."public"."order_registration"."ps_detail_key" = "_company_"."public"."ps_details"."ps_detail_key"
    left join "_company_"."public"."firm_prods" on "_company_"."public"."ps_details"."product_key" = "_company_"."public"."firm_prods"."firm_prod_key"
where
"_company_"."public"."order_registration"."firms" = ${firmKey}
    AND "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
    AND from_iso8601_timestamp('${dateTo}')

    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
COUNT("sub_query"."load_key") as sum_count_load,
ROUND(SUM("sub_query"."discharge_amount")) AS sum_discharge_amount,
ROUND(SUM("sub_query"."load_cube")) AS sum_load_cube,
"sub_query"."prod_key" AS product_key,
"senaam"."public"."products"."prod_name"
FROM
    (
      ${queryAllCompany}
    ) AS sub_query
    left join "senaam"."public"."products" on "sub_query"."prod_key" = "senaam"."public"."products"."prod_key"
GROUP BY
    "sub_query"."prod_key",
    "senaam"."public"."products"."prod_name"
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);
    const result = await trino(finalSqlSorted);

    return result;
  },

  consumeRawMaterialsByCompanies: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
  }) => {
    const beginSql = `
SELECT
        _company_.public.loads.load_key               ,
        _company_.public.firm_prods.producer_firm_key ,
        _company_.public.firm_prods.prod_key          ,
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
where
        "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
AND     from_iso8601_timestamp('${dateTo}')
AND     "_company_"."public"."firm_prods"."prod_key" != 0
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `

SELECT
"sub_query"."producer_firm_key"                      AS producer_firm_key  ,
"senaam"."public"."firms"."firm_name"                AS producer_firm_name ,
ROUND(SUM("sub_query"."amount_consume"), 2)          AS sum_amount_consume ,
COUNT("sub_query"."load_key")                        AS sum_count_load     ,
"sub_query"."prod_key"                               AS product_key        ,
"senaam"."public"."products"."prod_name"             AS product_name       ,
"senaam"."public"."products"."prod_type"             AS prod_type          ,
MAX("sub_query"."load_key")                          AS one_of_load_key
FROM
    ( ${queryAllCompany} ) AS sub_query
left join
    "senaam"."public"."products"
on
    "sub_query"."prod_key" = "senaam"."public"."products"."prod_key"
left join
    "senaam"."public"."firms"
on
    "sub_query"."producer_firm_key" = "senaam"."public"."firms"."firm_key"
GROUP BY
    "sub_query"."producer_firm_key"         ,
    "sub_query"."prod_key"                  ,
    "senaam"."public"."products"."prod_name",
    "senaam"."public"."products"."prod_type",
    "senaam"."public"."firms"."firm_name"
    `;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);
    const result = await trino(finalSqlSorted);

    return result;
  },

  consumeProductByProjects: async ({
    dateFrom = null,
    dateTo = null,
    projectRenewalCode = null,
    projectType = null,
    ownerCode = null,
    citySection = null,
    orderBy = null,
  }) => {
    const beginSql = `
SELECT
    _company_.public.loads.load_key         as load_key        ,
    _company_.public.loads.load_cube        as load_cube       ,
    _company_.public.loads.discharge_amount as discharge_amount,
    _company_.public.pre_sale.proj_key      as proj_key        
FROM
    _company_.public.loads
LEFT JOIN
    _company_.public."order_registration"
ON
    _company_.public.loads.order_reg_key = _company_.public.order_registration.order_reg_key
LEFT JOIN
    _company_.public."ps_details"
ON
    _company_.public.ps_details.ps_detail_key = _company_.public.order_registration.ps_detail_key
LEFT JOIN
    _company_.public."pre_sale"
ON
    _company_.public.pre_sale.pre_sale_key = _company_.public.ps_details.pre_sale_key
LEFT JOIN
    _company_.public."firm_prods"
ON
    _company_.public.firm_prods.firm_prod_key = _company_.public.ps_details.product_key
where
    "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
AND     from_iso8601_timestamp('${dateTo}')
AND     "_company_"."public"."firm_prods"."prod_key" != 0
`;

    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    "sub_query"."proj_key"                        AS project_key          ,
    ROUND(SUM("sub_query"."load_cube"), 2)        AS sum_load_cube        ,
    ROUND(SUM("sub_query"."discharge_amount"), 2) AS sum_discharge_amount ,
    COUNT("sub_query"."load_key")                 AS sum_count_load       ,
    "senaam"."public"."projects"."proj_name"      AS project_name         ,
    "senaam"."public"."projects"."proj_address"   AS project_address      ,
    "senaam"."public"."projects"."gover_pri"      AS project_type         ,
    "general_project_type"."description"          AS project_type_name    ,
    "senaam"."public"."projects"."proj_id"        AS project_renewal_code ,
    "senaam"."public"."projects"."owner"          AS project_owner_code   ,
    "senaam"."public"."projects"."city_section"   AS city_section         ,
    "general_city_section"."description"          AS city_section_name    

FROM
    ( ${queryAllCompany} ) AS sub_query
left join
    "senaam"."public"."projects"
on
    "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"

left join
    "senaam"."public"."general" as "general_project_type"
on
    "senaam"."public"."projects"."gover_pri" = "general_project_type"."code"

  
left join
    "senaam"."public"."general" as "general_city_section"
on
    "senaam"."public"."projects"."city_section" = "general_city_section"."code"

    
WHERE
    ${
      projectRenewalCode
        ? `"senaam"."public"."projects"."proj_id" LIKE '%${projectRenewalCode}%'`
        : "TRUE"
    }
AND
    ${
      projectType
        ? `"senaam"."public"."projects"."gover_pri" = ${projectType}`
        : "TRUE"
    }
AND
    ${
      ownerCode
        ? `"senaam"."public"."projects"."owner" LIKE '%${ownerCode}%'`
        : "TRUE"
    }
AND
    ${
      citySection
        ? `"senaam"."public"."projects"."city_section" = ${citySection}`
        : "TRUE"
    }

GROUP BY
    "sub_query"."proj_key"                       ,
    "senaam"."public"."projects"."proj_name"     ,
    "senaam"."public"."projects"."proj_address"  ,
    "senaam"."public"."projects"."proj_type"     ,
    "senaam"."public"."projects"."gover_pri"     ,
    "general_project_type"."description"         ,
    "senaam"."public"."projects"."owner"         ,
    "senaam"."public"."projects"."proj_id"       ,
    "senaam"."public"."projects"."city_section"  ,
    "general_city_section"."description"  
`;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  consumeProductOneProject: async ({
    projectKey = null,
    dateFrom = null,
    dateTo = null,
    orderBy = null,
  }) => {
    const beginSql = `
SELECT
    _company_.public.loads.load_key              as load_key        ,
    _company_.public.firm_prods.prod_key         as product_key     ,
    _company_.public.loads.load_cube             as load_cube       ,
    _company_.public.loads.discharge_amount      as discharge_amount,
    _company_.public.pre_sale.proj_key           as project_key     ,
    _company_.public.order_registration.firms    as firms_key       ,
    _company_."public"."loads"."loading_date"    as loading_date
FROM
    _company_.public.loads
LEFT JOIN
    _company_.public."order_registration"
ON
    _company_.public.loads.order_reg_key = _company_.public.order_registration.order_reg_key
LEFT JOIN
    _company_.public."ps_details"
ON
    _company_.public.ps_details.ps_detail_key = _company_.public.order_registration.ps_detail_key
LEFT JOIN
    _company_.public."pre_sale"
ON
    _company_.public.pre_sale.pre_sale_key = _company_.public.ps_details.pre_sale_key
LEFT JOIN
    _company_.public."firm_prods"
ON
    _company_.public.firm_prods.firm_prod_key = _company_.public.ps_details.product_key
where
    "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
AND     from_iso8601_timestamp('${dateTo}')
AND    "_company_"."public"."firm_prods"."prod_key" != 0
AND    "_company_"."public"."pre_sale"."proj_key" = CAST('${projectKey}' AS uuid)  
`;

    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    "sub_query"."project_key"                     AS project_key          ,
    "sub_query"."firms_key"                       AS firms_key            ,
    "general_firms"."firm_name"                   AS firms_key_name       ,
    "sub_query"."product_key"                     AS product_key          ,
    "general_product_key"."prod_name"             AS product_key_name     ,
    ROUND(SUM("sub_query"."load_cube"), 2)        AS sum_load_cube        ,
    ROUND(SUM("sub_query"."discharge_amount"), 2) AS sum_discharge_amount ,
    COUNT("sub_query"."load_key")                 AS sum_count_load       ,
    DATE("sub_query"."loading_date")              AS loading_date         ,
    "senaam"."public"."projects"."proj_name"      AS project_name         ,
    "senaam"."public"."projects"."proj_address"   AS project_address      ,
    "senaam"."public"."projects"."gover_pri"      AS project_type         ,
    "general_project_type"."description"          AS project_type_name    ,
    "senaam"."public"."projects"."proj_id"        AS project_renewal_code ,
    "senaam"."public"."projects"."owner"          AS project_owner_code   ,
    "senaam"."public"."projects"."city_key"       AS city_key             ,
    "senaam"."public"."projects"."proj_area"      AS proj_area            ,
    "senaam"."public"."projects"."proj_status"    AS proj_status          ,
    "senaam"."public"."projects"."pstart_date"    AS pstart_date          ,
    "senaam"."public"."projects"."pend_date"      AS pend_date            ,
    "senaam"."public"."projects"."progress_rate"  AS progress_rate        ,
    "senaam"."public"."projects"."progress_phase" AS progress_phase       ,
    "senaam"."public"."projects"."register_date"  AS register_date        ,
    "senaam"."public"."projects"."registrar"      AS registrar            ,
    "senaam"."public"."projects"."x_geo"          AS x_geo                ,
    "senaam"."public"."projects"."y_geo"          AS y_geo                ,
    "senaam"."public"."projects"."structue"       AS structue             ,
    "senaam"."public"."projects"."city_section"   AS city_section         ,
    "senaam"."public"."projects"."proj_unique_id" AS proj_unique_id
FROM
    ( ${queryAllCompany} ) AS sub_query
left join
    "senaam"."public"."projects"
on
    "sub_query"."project_key" = "senaam"."public"."projects"."proj_key"
left join
    "senaam"."public"."general" as "general_project_type"
on
    "senaam"."public"."projects"."gover_pri" = "general_project_type"."code"
left join
    "senaam"."public"."products" as "general_product_key"
on
    "sub_query"."product_key" = "general_product_key"."prod_key"
left join
"senaam"."public"."firms" as "general_firms"
on
"sub_query"."firms_key" = "general_firms"."firm_key"

GROUP BY
    "sub_query"."project_key"                    ,
    "sub_query"."firms_key"                      ,
    DATE("sub_query"."loading_date")             ,
    "general_firms"."firm_name"                  ,
    "sub_query"."product_key"                    ,
    "senaam"."public"."projects"."proj_name"     ,
    "senaam"."public"."projects"."proj_address"  ,
    "senaam"."public"."projects"."proj_type"     ,
    "senaam"."public"."projects"."gover_pri"     ,
    "senaam"."public"."projects"."owner"         ,
    "senaam"."public"."projects"."proj_id"       ,
    "senaam"."public"."projects"."city_key"      ,
    "senaam"."public"."projects"."proj_area"     ,
    "senaam"."public"."projects"."proj_status"   ,
    "senaam"."public"."projects"."pstart_date"   ,
    "senaam"."public"."projects"."pend_date"     ,
    "senaam"."public"."projects"."progress_rate" ,
    "senaam"."public"."projects"."progress_phase",
    "senaam"."public"."projects"."register_date" ,
    "senaam"."public"."projects"."registrar"     ,
    "senaam"."public"."projects"."x_geo"         ,
    "senaam"."public"."projects"."y_geo"         ,
    "senaam"."public"."projects"."structue"      ,
    "senaam"."public"."projects"."city_section"  ,
    "senaam"."public"."projects"."proj_unique_id",
    "general_project_type"."description"         ,
    "general_product_key"."prod_name"

`;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);
    // const result = finalSqlSorted;

    return result;
  },

  produceCompanyByProjects: async ({
    firmKey = null,
    dateFrom = null,
    dateTo = null,
    orderBy = null,
  }) => {
    const beginSql = `
SELECT
    _company_.public.loads.load_key                        as load_key        ,
    _company_.public.order_registration.order_reg_key      as order_reg_key   ,
    _company_.public.order_registration.firms              as firm_key        ,
    _company_.public.loads.load_cube                       as load_cube       ,
    _company_.public.loads.discharge_amount                as discharge_amount,
    _company_.public.pre_sale.proj_key                     as project_key     ,
    "_company_"."public"."loads"."loading_date"            as loading_date    
FROM
    _company_.public.loads
LEFT JOIN
    _company_.public."order_registration"
ON
    _company_.public.loads.order_reg_key = _company_.public.order_registration.order_reg_key
LEFT JOIN
    _company_.public."ps_details"
ON
    _company_.public.ps_details.ps_detail_key = _company_.public.order_registration.ps_detail_key
LEFT JOIN
    _company_.public."pre_sale"
ON
    _company_.public.pre_sale.pre_sale_key = _company_.public.ps_details.pre_sale_key
LEFT JOIN
    _company_.public."firm_prods"
ON
    _company_.public.firm_prods.firm_prod_key = _company_.public.ps_details.product_key

where
    "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
AND     from_iso8601_timestamp('${dateTo}')
AND     "_company_"."public"."firm_prods"."prod_key" != 0
AND     "_company_"."public"."order_registration"."firms" = ${firmKey}
`;

    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    "sub_query"."project_key"                     AS project_key          ,
    DATE("sub_query"."loading_date")              AS loading_date         ,
    COUNT("sub_query"."load_key")                 AS sum_count_load       ,
    "sub_query"."order_reg_key"                   AS order_reg_key        ,
    ROUND(SUM("sub_query"."load_cube"), 2)        AS sum_load_cube        ,
    ROUND(SUM("sub_query"."discharge_amount"), 2) AS sum_discharge_amount ,
    "senaam"."public"."projects"."proj_name"      AS project_name         ,
    "senaam"."public"."projects"."proj_address"   AS project_address      ,
    "senaam"."public"."projects"."x_geo"          AS project_x_geo       ,
    "senaam"."public"."projects"."y_geo"          AS project_y_geo       ,
    "senaam"."public"."firms"."factory_x_geo"                             ,
    "senaam"."public"."firms"."factory_y_geo"    

FROM
    ( ${queryAllCompany} ) AS sub_query
left join
    "senaam"."public"."projects"
on
    "sub_query"."project_key" = "senaam"."public"."projects"."proj_key"

left join
    "senaam"."public"."general" as "general_project_type"
on
    "senaam"."public"."projects"."gover_pri" = "general_project_type"."code"
  
left join
    "senaam"."public"."general" as "general_city_section"
on
    "senaam"."public"."projects"."city_section" = "general_city_section"."code"
  
left join
    "senaam"."public"."firms"
on
    "senaam"."public"."firms"."firm_key" = "sub_query"."firm_key"
GROUP BY
    "sub_query"."project_key"                    ,
    DATE("sub_query"."loading_date")             ,
    "sub_query"."order_reg_key"                  ,
    "senaam"."public"."projects"."proj_name"     ,
    "senaam"."public"."projects"."proj_address"  ,
    "senaam"."public"."firms"."factory_x_geo"    ,
    "senaam"."public"."firms"."factory_y_geo"    ,
    "senaam"."public"."projects"."x_geo"         ,
    "senaam"."public"."projects"."y_geo" 
`;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  produceCompanyProjectsByLoads: async ({
    firmKey = null,
    projectKey = null,
    date = null,
    orderBy = null,
  }) => {
    const beginSql = `
SELECT
    _company_.public.loads.load_key                        as load_key        ,
    _company_.public.order_registration.order_reg_key      as order_reg_key   ,
    _company_.public.loads.load_cube                       as load_cube       ,
    _company_.public.loads.discharge_amount                as discharge_amount,
    _company_.public.pre_sale.proj_key                     as project_key     ,
    "_company_"."public"."loads"."loading_date"            as loading_date    ,
    "_company_"."public"."loads"."truck_key"               as truck_key       ,
    "_company_"."public"."loads"."pelak_no"                as pelak_no        ,
    "_company_"."public"."loads"."pelak_seri"              as pelak_seri      ,
    "_company_"."public"."drivers"."driver_lname"          as driver_lname    ,
    "_company_"."public"."drivers"."driver_fname"          as driver_fname    ,
    "_company_"."public"."loads"."driver_key"              as driver_key      
FROM
    _company_.public.loads
LEFT JOIN
    _company_.public."order_registration"
ON
    _company_.public.loads.order_reg_key = _company_.public.order_registration.order_reg_key
LEFT JOIN
    _company_.public."ps_details"
ON
    _company_.public.ps_details.ps_detail_key = _company_.public.order_registration.ps_detail_key
LEFT JOIN
    _company_.public."pre_sale"
ON
    _company_.public.pre_sale.pre_sale_key = _company_.public.ps_details.pre_sale_key
LEFT JOIN
    _company_.public."firm_prods"
ON
    _company_.public.firm_prods.firm_prod_key = _company_.public.ps_details.product_key
-- LEFT JOIN
--    _company_.public."firm_trucks"
-- ON
--     _company_.public.firm_trucks.firm_truck_key = _company_.public.loads.truck_key
LEFT JOIN
    _company_.public."drivers"
ON
    _company_.public.drivers.driver_key = _company_.public.loads.driver_key
where
DATE ("_company_"."public"."loads"."loading_date") = DATE(from_iso8601_timestamp('${date}'))
AND     "_company_"."public"."order_registration"."firms" = ${firmKey}
AND     "_company_"."public"."pre_sale"."proj_key" = CAST('${projectKey}' AS uuid)
AND     "_company_"."public"."firm_prods"."prod_key" != 0
`;

    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    "sub_query"."load_key"                        AS load_key             ,
    "sub_query"."project_key"                     AS project_key          ,
    "sub_query"."loading_date"                    AS loading_date         ,
    "sub_query"."order_reg_key"                   AS order_reg_key        ,
    ROUND("sub_query"."load_cube", 2)             AS load_cube            ,
    ROUND("sub_query"."discharge_amount", 2)      AS sum_discharge_amount ,
    "senaam"."public"."projects"."proj_name"      AS project_name         ,
    "senaam"."public"."projects"."proj_address"   AS project_address      ,
    "sub_query"."driver_lname"                    as driver_lname         ,
    "sub_query"."driver_fname"                    as driver_fname         ,
    "sub_query"."driver_key"                      as driver_key           ,
    "senaam"."public"."trucks"."pelak_no"         as pelak_no             ,
    "senaam"."public"."trucks"."pelak_seri"       as pelak_seri           ,
    "senaam"."public"."trucks"."truck_name"       as truck_name           ,
    "senaam"."public"."trucks"."truck_key"        as truck_key            

FROM
    ( ${queryAllCompany} ) AS sub_query
left join
    "senaam"."public"."projects"
on
    "sub_query"."project_key" = "senaam"."public"."projects"."proj_key"

left join
    "senaam"."public"."trucks" 
on
    "sub_query"."truck_key" = "trucks"."truck_key"

left join
    "senaam"."public"."general" as "general_project_type"
on
    "senaam"."public"."projects"."gover_pri" = "general_project_type"."code"
  
left join
    "senaam"."public"."general" as "general_city_section"
on
    "senaam"."public"."projects"."city_section" = "general_city_section"."code"
`;

    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  // * مشاهده کارت پیمانه کارخانه ها
  measureCard: async ({ firmName = "", loadKey = null }) => {
    const beginSql = `
    SELECT
        _company_.public.measure_card_full_data_view.*
    FROM
        _company_.public.measure_card_full_data_view
    WHERE
        "_company_"."public"."measure_card_full_data_view"."load_key" = ${loadKey}
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: [firmName],
        mode: "set",
      },
    ]);

    const result = await trino(queryAllCompany);

    return result;
  },

  sumProduceByConcretingPosition: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmKey = null,
  }) => {
    const beginSql = `
select
    "_company_"."public"."loads"."load_key",
    "_company_"."public"."loads"."discharge_amount",
    "_company_"."public"."loads"."load_cube",
    "_company_"."public"."order_registration"."firms" AS firm_key,
    "_company_"."public"."order_registration"."position" AS position
from
    "_company_"."public"."loads"
    left join "_company_"."public"."order_registration" on "_company_"."public"."loads"."order_reg_key" = "_company_"."public"."order_registration"."order_reg_key"
where
    "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
    AND from_iso8601_timestamp('${dateTo}')
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
COUNT("sub_query"."load_key") as sum_count_load,
ROUND(SUM("sub_query"."discharge_amount")) AS sum_discharge_amount,
ROUND(SUM("sub_query"."load_cube")) AS sum_load_cube,
"sub_query"."position" AS position_key ,
general_position."description"     AS position_name 
FROM
    (
      ${queryAllCompany}
    ) AS sub_query
left join
    "senaam"."public"."general" as "general_position"
on
    "sub_query"."position" = "general_position"."code"
where 
    ${firmKey ? `"sub_query"."firm_key" = ${firmKey}` : "TRUE"}
GROUP BY
    "sub_query"."position",
    general_position."description"
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  sumProduceByConcretingPositionDetails: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmKey = null,
    positionKey = null,
  }) => {
    const beginSql = `
select
    "_company_"."public"."loads"."load_key",
    "_company_"."public"."loads"."discharge_amount",
    "_company_"."public"."loads"."load_cube",
    "_company_"."public"."order_registration"."firms" AS firm_key,
    "_company_"."public"."order_registration"."position" AS position,
    '_company_' as firm_name_en
from
    "_company_"."public"."loads"
    left join "_company_"."public"."order_registration" on "_company_"."public"."loads"."order_reg_key" = "_company_"."public"."order_registration"."order_reg_key"
where
    "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}')
    AND from_iso8601_timestamp('${dateTo}')
AND
${
  positionKey
    ? `"_company_"."public"."order_registration"."position" = ${positionKey}`
    : "TRUE"
}
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
COUNT("sub_query"."load_key") as sum_count_load,
ROUND(SUM("sub_query"."discharge_amount")) AS sum_discharge_amount,
ROUND(SUM("sub_query"."load_cube")) AS sum_load_cube,
"sub_query"."position" AS position_key ,
general_position."description"     AS position_name ,
"sub_query"."firm_name_en",
"senaam"."public"."firms"."firm_name"
FROM
    (
      ${queryAllCompany}
    ) AS sub_query

left join
    "senaam"."public"."firms"
on
    "sub_query"."firm_name_en" = "senaam"."public"."firms"."firm_name_e"
    
left join
    "senaam"."public"."general" as "general_position"
on
    "sub_query"."position" = "general_position"."code"

where 
    ${firmKey ? `"sub_query"."firm_key" = ${firmKey}` : "TRUE"}
GROUP BY
    "sub_query"."position",
    general_position."description","sub_query"."firm_name_en",
    "senaam"."public"."firms"."firm_name"
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  sumProduceByProjectDistrict: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmKey = null,
  }) => {
    const beginSql = `
SELECT
    _company_.public.loads.load_key        ,
    _company_.public.loads.proj_key        ,
    _company_.public.loads.discharge_amount,
    _company_.public.order_registration.firms    as firm_key       ,
    _company_.public.loads.load_cube
FROM
    _company_.public."loads"
left join "_company_"."public"."order_registration" on "_company_"."public"."loads"."order_reg_key" = "_company_"."public"."order_registration"."order_reg_key"

where
    "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}') AND from_iso8601_timestamp('${dateTo}')
`;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    senaam.public."general".code                                                         ,
    senaam.public."general".description                                                  ,
    COALESCE(ROUND(SUM("sub_query"."discharge_amount"), 3)/10,0) AS sum_discharge_amount ,
    COALESCE(ROUND(SUM("sub_query"."load_cube"), 3),0)           AS sum_load_cube        ,
    COUNT("sub_query"."load_key")                                AS sum_count_load
FROM
    senaam.public."general"
left join
    senaam.public.projects
on
    senaam.public."projects".city_section = senaam.public."general".code
left join
    (${queryAllCompany}) as sub_query
on
    sub_query.proj_key = senaam.public.projects.proj_key
WHERE
    senaam.public."general".pre_code = 53
    AND
    ${firmKey ? `"sub_query"."firm_key" = ${firmKey}` : "TRUE"}
GROUP BY
    senaam.public."general".code,
    senaam.public."general".description
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  sumProduceByMixDesign: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmName = null,
  }) => {
    const beginSql = `
SELECT *
FROM
    _company_.public."mix_design_per_order_reg_view"
where
    "_company_"."public"."mix_design_per_order_reg_view"."discharge_date" BETWEEN from_iso8601_timestamp('${dateFrom}') AND from_iso8601_timestamp('${dateTo}')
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

  // ! ================================================================================
  // ! ==================================must be fix===================================
  // ! ================================================================================

  sandSoftModuleAvgByProducer: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    ProducerKey = null,
  }) => {
    const beginSql = `
SELECT
        _company_.public.module_report_trino_view.module_key        as lab_key           ,
        _company_.public.module_report_trino_view.fm                as fm                ,
        _company_.public.module_report_trino_view.alak_200          as alak_200          ,
        _company_.public.module_report_trino_view.sampling_date     as sampling_date     ,
        _company_.public.module_report_trino_view.producer_firm_key as producer_firm_key ,
        _company_.public.module_report_trino_view.firm_key          as firm_key ,
        _company_.public.module_report_trino_view.firm_name         as firm_name ,
        _company_.public.module_report_trino_view.firm_name_en      as firm_name_en ,
        52                                                          as prod_key          
from
        _company_.public.module_report_trino_view
WHERE
        _company_.public.module_report_trino_view.fm       != 0
AND     _company_.public.module_report_trino_view.alak_200 != 0
AND    ${
      ProducerKey
        ? `_company_.public.module_report_trino_view.producer_firm_key = ${ProducerKey}`
        : "TRUE"
    } 
AND  ${
      dateFrom
        ? `"_company_"."public"."module_report_trino_view"."sampling_date"  >= from_iso8601_timestamp('${dateFrom}')`
        : "TRUE"
    }
AND
       ${
         dateTo
           ? `"_company_"."public"."module_report_trino_view"."sampling_date"  <= from_iso8601_timestamp('${dateTo}')`
           : "TRUE"
       }
`;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: ["laboratories"],
        mode: "add",
      },
    ]);

    const finalSql = `
SELECT
    COUNT("sub_query"."lab_key")             as sum_count_lab,
    ROUND(AVG("sub_query"."fm") , 3)         as avg_fm       ,
    ROUND(AVG("sub_query"."alak_200") , 3)   AS avg_alak200  ,
    max("sub_query"."alak_200")              AS max_alak200  ,
    min("sub_query"."alak_200")              AS min_alak200  ,
    max("sub_query"."fm")                    AS max_fm       ,
    min("sub_query"."fm")                    AS min_fm       ,
    firms_producer_firm_key.firm_name        as producer_firm_name,
    "sub_query"."producer_firm_key"
FROM
    (${queryAllCompany}) AS sub_query

left join
    "senaam"."public"."firms" as firms_producer_firm_key
on
    "sub_query"."producer_firm_key" = "firms_producer_firm_key".firm_key

GROUP BY
     firms_producer_firm_key.firm_name ,
     "sub_query"."producer_firm_key"
`;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  sandSoftModuleProducerDetails: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    ProducerKey = null,
  }) => {
    const beginSql = `
SELECT
        _company_.public.module_report_trino_view.module_key        as lab_key           ,
        _company_.public.module_report_trino_view.fm                as fm                ,
        _company_.public.module_report_trino_view.alak_200          as alak_200          ,
        _company_.public.module_report_trino_view.sampling_date     as sampling_date     ,
        _company_.public.module_report_trino_view.producer_firm_key as producer_firm_key ,
        _company_.public.module_report_trino_view.firm_key          as firm_key ,
        _company_.public.module_report_trino_view.firm_name         as firm_name ,
        _company_.public.module_report_trino_view.firm_name_en      as firm_name_en ,
        52                                                          as prod_key          
from
        _company_.public.module_report_trino_view
WHERE
        _company_.public.module_report_trino_view.fm       != 0
AND     _company_.public.module_report_trino_view.alak_200 != 0
AND     _company_.public.module_report_trino_view.producer_firm_key = ${ProducerKey}
AND  ${
      dateFrom
        ? `"_company_"."public"."module_report_trino_view"."sampling_date"  >= from_iso8601_timestamp('${dateFrom}')`
        : "TRUE"
    }
AND
       ${
         dateTo
           ? `"_company_"."public"."module_report_trino_view"."sampling_date"  <= from_iso8601_timestamp('${dateTo}')`
           : "TRUE"
       }
`;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: ["laboratories"],
        mode: "add",
      },
    ]);

    const finalSql = `
SELECT
    "sub_query".firm_name_en                     ,
    COUNT("sub_query"."lab_key")         as sum_count_lab,
    ROUND(AVG("sub_query"."fm") , 3) AS avg_fm       ,
    max("sub_query"."fm")            AS max_fm       ,
    min("sub_query"."fm")            AS min_fm       ,
    ROUND(AVG("sub_query"."alak_200") , 3)   AS avg_alak200  ,
    max("sub_query"."alak_200")              AS max_alak200  ,
    min("sub_query"."alak_200")              AS min_alak200  ,
    "senaam"."public"."firms".firm_name                  ,
    "sub_query"."producer_firm_key"
FROM
    (${queryAllCompany}) as sub_query

left join
"senaam"."public"."firms"
on
"sub_query"."firm_name_en" = "senaam"."public"."firms".firm_name_e

GROUP BY
"sub_query".firm_name_en           ,
"senaam"."public"."firms".firm_key ,
"senaam"."public"."firms".firm_name,
 "sub_query"."producer_firm_key"      
`;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  sandSoftModuleAvgByCompany: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmName = null,
  }) => {
    const beginSql = `
SELECT
        _company_.public.module_report_trino_view.module_key        as lab_key           ,
        _company_.public.module_report_trino_view.fm                as fm                ,
        _company_.public.module_report_trino_view.alak_200          as alak_200          ,
        _company_.public.module_report_trino_view.sampling_date     as sampling_date     ,
        _company_.public.module_report_trino_view.producer_firm_key as producer_firm_key ,
        _company_.public.module_report_trino_view.firm_key          as firm_key ,
        _company_.public.module_report_trino_view.firm_name         as firm_name ,
        _company_.public.module_report_trino_view.firm_name_en      as firm_name_en ,
        52                                                          as prod_key          
from
        _company_.public.module_report_trino_view
WHERE
        _company_.public.module_report_trino_view.fm       != 0
AND     _company_.public.module_report_trino_view.alak_200 != 0
AND
    "_company_"."public"."module_report_trino_view"."sampling_date" BETWEEN from_iso8601_timestamp('${dateFrom}') AND from_iso8601_timestamp('${dateTo}')
`;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: ["laboratories"],
        mode: "add",
      },
    ]);

    const finalSql = `
SELECT
        "sub_query".firm_name_en                     ,
        COUNT("sub_query"."lab_key")         as sum_count_lab,
        ROUND(AVG("sub_query"."fm") , 3) AS avg_fm       ,
        max("sub_query"."fm")            AS max_fm       ,
        min("sub_query"."fm")            AS min_fm       ,
        ROUND(AVG("sub_query"."alak_200") , 3)   AS avg_alak200  ,
        max("sub_query"."alak_200")              AS max_alak200  ,
        min("sub_query"."alak_200")              AS min_alak200  ,
        "senaam"."public"."firms".firm_name                  
FROM
        (${queryAllCompany}) as sub_query

left join
    "senaam"."public"."firms"
on
    "sub_query"."firm_name_en" = "senaam"."public"."firms".firm_name_e

WHERE
    ${firmName ? `"sub_query"."firm_name_en" = '${firmName}'` : "TRUE"}

GROUP BY
        "sub_query".firm_name_en,
        "senaam"."public"."firms".firm_name             
`;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  sandSoftModuleAvgSpecifyCompany: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmName = null,
  }) => {
    const beginSql = `
SELECT
        _company_.public.module_report_trino_view.module_key        as lab_key           ,
        _company_.public.module_report_trino_view.fm                as fm                ,
        _company_.public.module_report_trino_view.alak_200          as alak_200          ,
        _company_.public.module_report_trino_view.sampling_date     as sampling_date     ,
        _company_.public.module_report_trino_view.producer_firm_key as producer_firm_key ,
        _company_.public.module_report_trino_view.firm_key          as firm_key ,
        _company_.public.module_report_trino_view.firm_name         as firm_name ,
        _company_.public.module_report_trino_view.firm_name_en      as firm_name_en ,
        52                                                          as prod_key          
from
        _company_.public.module_report_trino_view
WHERE
        _company_.public.module_report_trino_view.fm       != 0
AND     _company_.public.module_report_trino_view.alak_200 != 0
AND
    "_company_"."public"."module_report_trino_view"."sampling_date" BETWEEN from_iso8601_timestamp('${dateFrom}') AND from_iso8601_timestamp('${dateTo}')
`;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: ["laboratories"],
        mode: "add",
      },
    ]);

    const finalSql = `
SELECT
        "sub_query".firm_name_en                     ,
        COUNT("sub_query"."lab_key")         as sum_count_lab,
        ROUND(AVG("sub_query"."fm") , 3) AS avg_fm       ,
        max("sub_query"."fm")            AS max_fm       ,
        min("sub_query"."fm")            AS min_fm       ,
        "senaam"."public"."firms".firm_name                  ,
        firms_producer_firm_key.firm_name as producer_firm_name,
        "sub_query"."producer_firm_key"
FROM
        (${queryAllCompany}) as sub_query

left join
    "senaam"."public"."firms"
on
    "sub_query"."firm_name_en" = "senaam"."public"."firms".firm_name_e

left join
    "senaam"."public"."firms" as firms_producer_firm_key
on
    "sub_query"."producer_firm_key" = "firms_producer_firm_key".firm_key
WHERE
    ${firmName ? `"sub_query"."firm_name_en" = '${firmName}'` : "TRUE"}

GROUP BY
    "sub_query".firm_name_en           ,
    "senaam"."public"."firms".firm_key ,
    "senaam"."public"."firms".firm_name,
     firms_producer_firm_key.firm_name ,
     "sub_query"."producer_firm_key"          
`;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  generalStatisticalReportAvgModule: async ({
    dateFrom = null,
    dateTo = null,
    firmName = null,
  }) => {
    const beginSql = `
SELECT
(
        SELECT
                count(load_key)
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as load_count,
(
        SELECT
                sum(_company_.public.loads.discharge_amount)
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as sum_discharge_amount,
(
        SELECT
                round(sum(_company_.public.loads.load_cube))
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as sum_load_cube,
(
        SELECT
                sum(COALESCE(_company_.public.loads.shen, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        }) as sum_raw_material_shen,
(
        SELECT
                sum(COALESCE(_company_.public.loads.maseh, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        }) as sum_raw_material_maseh,
(
        SELECT
                sum(COALESCE(_company_.public.loads.ab, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        }) as sum_raw_material_ab,
(
        SELECT
                sum(COALESCE(_company_.public.loads.siman, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        }) as sum_raw_material_siman,
(
        SELECT
                sum(COALESCE(_company_.public.loads.filler, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as sum_filler,
(
        SELECT
                sum(COALESCE(_company_.public.loads.afzodani, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as sum_afzodani,
(
        SELECT
                avg(_company_.public.module_report_trino_view.fm)
        from
        _company_.public.module_report_trino_view
        
        WHERE
        _company_.public.module_report_trino_view.fm       != 0

        AND
        _company_.public.module_report_trino_view.alak_200 != 0

        AND     ${
          dateFrom
            ? `_company_.public.module_report_trino_view.sampling_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.module_report_trino_view.sampling_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as avg_module_narmi,
(
        SELECT
                avg(_company_.public.module_report_trino_view.alak_200)
        from
        _company_.public.module_report_trino_view
        
        WHERE
        _company_.public.module_report_trino_view.fm       != 0
        
        AND
        _company_.public.module_report_trino_view.alak_200 != 0
        AND     ${
          dateFrom
            ? `_company_.public.module_report_trino_view.sampling_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.module_report_trino_view.sampling_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as avg_module_alak,
        '_company_'                                                                                                        as firm_name_en
`;

    const queryAllCompany = await queryOnAllCompany(
      beginSql,
      firmName
        ? [
            {
              list: [firmName],
              mode: "set",
            },
          ]
        : null
    );

    const avgAllQuery = `
SELECT
        ROUND(avg(sub_query.avg_module_narmi), 3)  as avg_module_narmi,
        ROUND(avg(sub_query.avg_module_alak), 3)  as avg_module_alak
FROM
        (${queryAllCompany}) as sub_query
WHERE
        sub_query.avg_module_narmi != 0
AND     sub_query.avg_module_alak  != 0
`;

    const senaamQueryResultAvg = await trino(avgAllQuery);

    return senaamQueryResultAvg;
  },

  generalStatisticalReportSenaamData: async ({
    dateFrom = null,
    dateTo = null,
  }) => {
    const querySenaam = `
SELECT
    (
            SELECT
                    count(proj_key)
            FROM
                    senaam.public.projects
            WHERE
                    ${
                      dateFrom
                        ? `senaam.public.projects.register_date  >= from_iso8601_timestamp('${dateFrom}')`
                        : "TRUE"
                    }
            AND     ${
              dateTo
                ? `senaam.public.projects.register_date <= from_iso8601_timestamp('${dateTo}')`
                : "TRUE"
            } ) as project_count,
    (
            SELECT
                    count(truck_key)
            FROM
                    senaam.public.trucks
            WHERE
                    senaam.public.trucks.truck_type = 92
            AND     senaam.public.trucks.status     = 126
            AND     ${
              dateFrom
                ? `senaam.public.trucks.created_at  >= from_iso8601_timestamp('${dateFrom}')`
                : "TRUE"
            }
            AND     ${
              dateTo
                ? `senaam.public.trucks.created_at <= from_iso8601_timestamp('${dateTo}')`
                : "TRUE"
            } ) as truck_count
`;

    const senaamQueryResultSum = await trino(querySenaam);

    return senaamQueryResultSum;
  },

  generalStatisticalReportCompaniesData: async ({
    dateFrom = null,
    dateTo = null,
    firmName = null,
  }) => {
    const beginSql = `
SELECT
(
        SELECT
                count(load_key)
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as load_count,
(
        SELECT
                sum(_company_.public.loads.discharge_amount)
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as sum_discharge_amount,
(
        SELECT
                round(sum(_company_.public.loads.load_cube))
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as sum_load_cube,
(
        SELECT
                sum(COALESCE(_company_.public.loads.shen, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        }) as sum_raw_material_shen,
(
        SELECT
                sum(COALESCE(_company_.public.loads.maseh, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        }) as sum_raw_material_maseh,
(
        SELECT
                sum(COALESCE(_company_.public.loads.ab, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        }) as sum_raw_material_ab,
(
        SELECT
                sum(COALESCE(_company_.public.loads.siman, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        }) as sum_raw_material_siman,
(
        SELECT
                sum(COALESCE(_company_.public.loads.filler, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as sum_filler,
(
        SELECT
                sum(COALESCE(_company_.public.loads.afzodani, 0) )
        FROM
                _company_.public.loads
        WHERE
                _company_.public.loads.returned_type = 0
        AND     ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as sum_afzodani,
(
        SELECT
                avg(_company_.public.module_report_trino_view.fm)
        from
        _company_.public.module_report_trino_view
        WHERE
        _company_.public.module_report_trino_view.fm       != 0
        AND
        _company_.public.module_report_trino_view.alak_200 != 0
        AND     ${
          dateFrom
            ? `_company_.public.module_report_trino_view.sampling_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.module_report_trino_view.sampling_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as avg_module_narmi,
(
        SELECT
                avg(_company_.public.module_report_trino_view.alak_200)
        from
                _company_.public.module_report_trino_view
        WHERE
                _company_.public.module_report_trino_view.fm       != 0
        AND     _company_.public.module_report_trino_view.alak_200 != 0
        AND     ${
          dateFrom
            ? `_company_.public.module_report_trino_view.sampling_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
        AND     ${
          dateTo
            ? `_company_.public.module_report_trino_view.sampling_date  <= from_iso8601_timestamp('${dateTo}')`
            : "TRUE"
        } ) as avg_module_alak,
        '_company_'                                                                                                        as firm_name_en
`;

    const queryAllCompany = await queryOnAllCompany(
      beginSql,
      firmName
        ? [
            {
              list: [firmName],
              mode: "set",
            },
          ]
        : null
    );

    const sumAllQuery = `
SELECT
        sum(COALESCE(sub_query.load_count, 0) ) as load_count,
        sum(COALESCE(sub_query.sum_discharge_amount, 0) ) as sum_discharge_amount,
        sum(COALESCE(sub_query.sum_load_cube, 0) ) as sum_load_cube,
        sum(COALESCE(sub_query.sum_raw_material_shen, 0) ) as sum_raw_material_shen,
        sum(COALESCE(sub_query.sum_raw_material_maseh, 0) ) as sum_raw_material_maseh,
        sum(COALESCE(sub_query.sum_raw_material_ab, 0) ) as sum_raw_material_ab,
        sum(COALESCE(sub_query.sum_raw_material_siman, 0) ) as sum_raw_material_siman,
        sum(COALESCE(sub_query.sum_filler, 0) ) as sum_filler,
        sum(COALESCE(sub_query.sum_afzodani, 0) ) as sum_afzodani
FROM
        (${queryAllCompany}) as sub_query
`;

    const allCompanyResult = await trino(sumAllQuery);

    return allCompanyResult;
  },

  // ! ================================================================================
  // ! ==================================must be fix===================================
  // ! ================================================================================

  concreteTestAvgGroupByProducerFirm: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmKey = null,
    resistance = null,
    sampleAge = null,
    betonFirmKey = null,
    cementProducer = null,
  }) => {
    const beginSql = `
SELECT
        _company_.public.concrete_test_report_trino_view.beton_key               as beton_key        ,
        _company_.public.concrete_test_report_trino_view.beton_sample_key        as beton_sample_key ,
        _company_.public.concrete_test_report_trino_view.resistance              as resistance       ,
        _company_.public.concrete_test_report_trino_view.sample_age              as sample_age       ,
        _company_.public.concrete_test_report_trino_view.p_result                as p_result         ,
        _company_.public.concrete_test_report_trino_view.sampling_date           as sampling_date    ,
        _company_.public.concrete_test_report_trino_view.beton_firm_key          as beton_firm_key   ,
        _company_.public.concrete_test_report_trino_view.firm_key                as firm_key         ,
        _company_.public.concrete_test_report_trino_view.cement_firm_producer    as cement_firm_producer
from
        _company_.public.concrete_test_report_trino_view
WHERE
${
  resistance ? `_company_.public.concrete_test_report_trino_view.resistance = ${resistance}` : "TRUE"
} 
AND    ${firmKey ? `_company_.public.concrete_test_report_trino_view.firm_key = ${firmKey}` : "TRUE"} 
AND    ${
      sampleAge
        ? `_company_.public.concrete_test_report_trino_view.sample_age = ${sampleAge}`
        : "TRUE"
    } 
AND    ${
      betonFirmKey
        ? `_company_.public.concrete_test_report_trino_view.beton_firm_key = ${betonFirmKey}`
        : "TRUE"
    } 
AND    ${
      cementProducer
        ? `_company_.public.concrete_test_report_trino_view.cement_firm_producer = ${cementProducer}`
        : "TRUE"
    } 
AND
    _company_.public.concrete_test_report_trino_view.sampling_date BETWEEN from_iso8601_timestamp('${dateFrom}') AND from_iso8601_timestamp('${dateTo}')
`;
    const queryAllCompany = await queryOnAllCompany(beginSql, [
      {
        list: ["laboratories"],
        mode: "add",
      },
    ]);

    const finalSql = `
SELECT
        COUNT("sub_query"."beton_key")         as sum_count_concrete_test ,
        ROUND(AVG("sub_query"."p_result") , 3) AS avg_p_result            ,
        max("sub_query"."p_result")            AS max_p_result            ,
        min("sub_query"."p_result")            AS min_p_result            ,
        sub_query.resistance                   as resistance              ,
        senaam.public."general".description    as resistance_name         ,
        sub_query.sample_age                   as sample_age              ,
        sub_query.beton_firm_key               as beton_firm_key          ,
        beton_firm_name.firm_name              as beton_firm_name         ,
        sub_query.firm_key                     as firm_key                ,
        sub_query.cement_firm_producer         as cement_firm_producer    ,
        cement_firm_name.firm_name             as cement_firm_producer_name      ,
        firm_name.firm_name                    as firm_name
FROM
        (${queryAllCompany}) as sub_query

LEFT JOIN
        senaam.public."general"
ON
        senaam.public."general".code = sub_query.resistance
LEFT JOIN
        senaam.public.firms as firm_name
ON
        firm_name.firm_key = sub_query.firm_key
LEFT JOIN
        senaam.public.firms as beton_firm_name
ON
        beton_firm_name.firm_key = sub_query.beton_firm_key
LEFT JOIN
        senaam.public.firms as cement_firm_name
ON
        cement_firm_name.firm_key = sub_query.cement_firm_producer
GROUP BY
        sub_query.beton_firm_key           ,
        sub_query.firm_key                 ,
        sub_query.sample_age               ,
        senaam.public."general".description,
        sub_query.resistance               ,
        firm_name.firm_name                ,
        sub_query.cement_firm_producer     ,
        cement_firm_name.firm_name ,
        beton_firm_name.firm_name     
`;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },

  illegalLoadsAmount: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    amount = null,
    limit = 30,
    offset = 0,
  }) => {
    const beginSql = `
select
    _company_.public.loads.load_key        ,
    _company_.public.loads.truck_key       ,
    _company_.public.loads.driver_key      ,
    _company_.public.loads.loading_date    ,
    _company_.public.loads.proj_key        ,
    _company_.public.loads.discharge_amount,
    _company_.public.drivers.driver_key,
    _company_.public.drivers.driver_fname,
    _company_.public.drivers.driver_lname,
    _company_.public.drivers.driver_mobile,
    '_company_' as firm_name_en
from
    _company_.public.loads

left join
    "_company_"."public"."drivers"
on
    _company_.public.loads.driver_key = _company_.public.drivers.driver_key

where
    _company_.public.loads.discharge_amount > ${amount}
and     ${
      dateFrom
        ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
        : "TRUE"
    }
and     ${
      dateTo
        ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }
    `;

    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
        "sub_query".*                                        ,
        "senaam"."public"."firms".firm_name                  ,
        "senaam"."public"."trucks".pelak_no                  ,
        "senaam"."public"."trucks".pelak_seri                ,
        "senaam"."public"."trucks".truck_name                ,
        "senaam"."public"."projects".proj_name                

FROM
        (${queryAllCompany}) as sub_query

left join
    "senaam"."public"."firms"
on
    "sub_query"."firm_name_en" = "senaam"."public"."firms".firm_name_e
      
left join
"senaam"."public"."trucks"
on
"sub_query"."truck_key" = "senaam"."public"."trucks".truck_key

left join
"senaam"."public"."projects"
on
"sub_query"."proj_key" = "senaam"."public"."projects".proj_key
`;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);
    const finalSqlPaginated = module.exports.paginator(finalSqlSorted, {
      limit,
      offset,
    });

    const result = await trino(finalSqlPaginated);

    return result;
  },

  illegalLoadsDistance: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    distance = null,
    limit = 30,
    offset = 0,
  }) => {
    const beginSql = `
    SELECT
    _company_.public.loads.load_key        ,
    _company_.public.loads.truck_key       ,
    _company_.public.loads.driver_key      ,
    _company_.public.loads.loading_date    ,
    _company_.public.loads.discharge_amount,
    _company_.public.drivers.driver_key    ,
    _company_.public.drivers.driver_fname  ,
    _company_.public.drivers.driver_lname  ,
    _company_.public.drivers.driver_mobile ,
    senaam.public.projects.proj_name    ,
    senaam.public.projects.x_geo        ,
    senaam.public.projects.y_geo        ,
    senaam.public.projects.proj_address ,
    senaam.public.firms.firm_name       ,
    senaam.public.firms.factory_x_geo   ,
    senaam.public.firms.factory_y_geo   ,
    senaam.public.firms.factory_address ,
    ROUND(ST_Distance( to_spherical_geography(ST_Point(CAST(senaam.public.firms.factory_x_geo AS double precision), CAST(senaam.public.firms.factory_y_geo AS double precision))), to_spherical_geography(ST_Point(CAST(senaam.public.projects.x_geo AS double precision), CAST(senaam.public.projects.y_geo AS double precision))) ) ) AS distance_in_meters
from
    _company_.public.loads
left join
    _company_.public.drivers
on
    _company_.public.loads.driver_key = _company_.public.drivers.driver_key
left join
    senaam.public.projects
on
    senaam.public.projects.proj_key = _company_.public.loads.proj_key
left join
    senaam.public.firms
on
    senaam.public.firms.firm_name_e = '_company_'

where
        ${
          dateFrom
            ? `_company_.public.loads.loading_date  >= from_iso8601_timestamp('${dateFrom}')`
            : "TRUE"
        }
and     ${
      dateTo
        ? `_company_.public.loads.loading_date  <= from_iso8601_timestamp('${dateTo}')`
        : "TRUE"
    }
    `;

    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    "sub_query".*
FROM
    (${queryAllCompany}) as sub_query
where
    sub_query.distance_in_meters > ${distance}
`;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);
    const finalSqlPaginated = module.exports.paginator(finalSqlSorted, {
      limit,
      offset,
    });

    const result = await trino(finalSqlPaginated);

    return result;
  },
};
