const getAllCatalogs = require("../utils/getAllCatalogs");

module.exports = async (query, option = null) => {
  const allCompany = await getAllCatalogs(option);
  const joinString = "\n UNION ALL \n";
  const result = allCompany
    .map((company) => query.replaceAll("_company_", company))
    .join(joinString);
  return result;
};
