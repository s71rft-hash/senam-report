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
  userInvoiceDetails: async ({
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
};
