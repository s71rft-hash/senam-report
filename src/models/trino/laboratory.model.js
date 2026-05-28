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
  // * گزارش سفارش های ثبت شده یک کارخانه در تاریخ مشخص
  orderRegReport: async ({
    dateFrom = null,
    dateTo = null,
    orderBy = null,
    firmName = "",
  }) => {
    const beginSql = `
SELECT *
FROM
    _company_.public."order_registration_baskool_view"
where
    "_company_"."public"."order_registration_baskool_view"."discharge_date" BETWEEN from_iso8601_timestamp('${dateFrom}') AND from_iso8601_timestamp('${dateTo}')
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
