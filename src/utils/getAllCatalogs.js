const trinoService = require("../helpers/trino.helper");
const trinoConfig = require("../../configs/trino.config");
let allCatalogs = [];
trinoService("SHOW CATALOGS")
  .then((i) => {
    allCatalogs = i;
  })
  .catch(() => {
    console.log("error in get all catalogs");
  });
// * mode
// * add ==> exclude
// * set ==> exactly
// * remove ==> include

module.exports = async (aggregateModeList) => {
  const arrayOfValues = allCatalogs.map((i) => i?.Catalog);
  const customList =
    arrayOfValues?.filter(
      (i) =>
        !trinoConfig[
          process.env.APP_MODE === "development" ? "development" : "production"
        ].excludeCatalogs.includes(i)
    ) || [];
  let result = [...customList];
  if (
    Array.isArray(aggregateModeList) &&
    aggregateModeList.every(
      (i) => typeof i === "object" && i.mode && Array.isArray(i.list)
    )
  ) {
    aggregateModeList.forEach((i) => {
      switch (i.mode) {
        case "remove":
          result = result.filter((j) => !i.list.includes(j));
          break;

        case "set":
          result = [...i.list];
          break;

        case "add":
          i.list.forEach((j) => result.push(j));
          break;

        default:
          console.log(`Unknown mode: ${i.mode}`);
      }
    });
    result = [...new Set(result)];
  }
  return result;
};
