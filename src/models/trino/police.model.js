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

  // * گزارش بارگیری و سفر ماشین آلات
  trucksLoadsReport: async ({
    orderBy = null,
    dateFrom = null,
    dateTo = null,
    firmKey = null,
    fromLoadingAmount = null,
    toLoadingAmount = null,
    plateNo = null,
    address = null,
    fromTruckCapacity = null,
    toTruckCapacity = null,
    chassisNo = null,
  }) => {
    const beginSql = `
SELECT
        _company_.public.loads.load_key           as load_key     ,
        _company_.public.loads.loading_date       as loading_date ,
        _company_.public.loads.discharge_amount   as discharge_amount ,
        _company_.public.loads.truck_key          as truck_key    ,
        _company_.public.order_registration.firms as firm_key     ,
        _company_.public.loads.pelak_no           as pelak_no     ,
        _company_.public.loads.pelak_seri         as pelak_seri   ,
        _company_.public.drivers.driver_key       as driver_key   ,
        _company_.public.drivers.driver_fname     as driver_fname ,
        _company_.public.drivers.driver_lname     as driver_lname ,
        _company_.public.drivers.driver_mobile    as driver_mobile,
        _company_.public.pre_sale.proj_key        as proj_key
FROM
        _company_.public.loads
LEFT JOIN
        _company_.public.drivers
ON
        _company_.public.loads.driver_key = _company_.public.drivers.driver_key
-- LEFT JOIN
--        _company_.public.firm_trucks
-- ON
--        _company_.public.loads.truck_key = _company_.public.firm_trucks.firm_truck_key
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

where
        "_company_"."public"."loads"."loading_date" BETWEEN from_iso8601_timestamp('${dateFrom}') AND from_iso8601_timestamp('${dateTo}')
AND
        "_company_"."public"."loads"."discharge_amount" != 0

AND
        ${
          firmKey
            ? `"_company_"."public"."order_registration"."firms" = ${firmKey}`
            : "TRUE"
        }
AND
        ${
          fromLoadingAmount
            ? `"_company_"."public"."loads"."discharge_amount" >= ${fromLoadingAmount}`
            : "TRUE"
        }
AND
        ${
          toLoadingAmount
            ? `"_company_"."public"."loads"."discharge_amount" <= ${toLoadingAmount}`
            : "TRUE"
        }
    `;
    const queryAllCompany = await queryOnAllCompany(beginSql);

    const finalSql = `
SELECT
    sub_query.load_key as load_key,
    sub_query.loading_date as loading_date,
    sub_query.truck_key as truck_key,
    sub_query.firm_key as firm_key,
    sub_query.driver_key as driver_key,
    sub_query.driver_fname as driver_fname,
    sub_query.driver_lname as driver_lname,
    sub_query.driver_mobile as driver_mobile,
    sub_query.proj_key as proj_key,
    sub_query.pelak_no as pelak_no,
    sub_query.pelak_seri as pelak_seri,
    sub_query.discharge_amount as discharge_amount,
    "senaam"."public"."firms"."firm_name" as firm_name,
    "senaam"."public"."projects"."proj_name" as proj_name,
    "senaam"."public"."projects"."proj_address" as proj_address,
    "senaam"."public"."trucks"."capacity" as trucks_capacity,
    "senaam"."public"."trucks"."chassis_no" as trucks_chassis_no
FROM
    (
      ${queryAllCompany}
    ) AS sub_query
    left join "senaam"."public"."firms" on "sub_query"."firm_key" = "senaam"."public"."firms"."firm_key"
    left join "senaam"."public"."trucks" on "sub_query"."truck_key" = "senaam"."public"."trucks"."truck_key"
    left join "senaam"."public"."projects" on "sub_query"."proj_key" = "senaam"."public"."projects"."proj_key"
WHERE
    ${
      fromTruckCapacity
        ? `"senaam"."public"."trucks"."capacity" >= ${fromTruckCapacity}`
        : "TRUE"
    }
AND
    ${
      toTruckCapacity
        ? `"senaam"."public"."trucks"."capacity" <= ${toTruckCapacity}`
        : "TRUE"
    }
AND
    ${
      address
        ? `"senaam"."public"."projects"."proj_address"  LIKE '%${address}%'`
        : "TRUE"
    }
AND
    ${
      chassisNo
        ? `"senaam"."public"."trucks"."chassis_no"  LIKE '%${chassisNo}%'`
        : "TRUE"
    }
AND
    ${plateNo ? `"sub_query"."pelak_no" LIKE '%${plateNo}%'` : "TRUE"}   
    `;
    const finalSqlSorted = module.exports.sorter(finalSql, orderBy);

    const result = await trino(finalSqlSorted);

    return result;
  },
};
