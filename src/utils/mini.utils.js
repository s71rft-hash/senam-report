const lux = require("luxon");

module.exports = {
  convertDate: (date) =>
    lux.DateTime.fromISO(date, { zone: "Asia/Tehran" }).toISO(),
  beginOfDate: (date) =>
    lux.DateTime.fromISO(date, { zone: "Asia/Tehran" }).startOf("day").toISO(),
  endOfDate: (date) =>
    lux.DateTime.fromISO(date, { zone: "Asia/Tehran" }).endOf("day").toISO(),
  convertDateToPersianDate: (date) => {
    const newConvertDate = new Date(date);
    try {
      const persianDate = newConvertDate.toLocaleDateString("fa-IR");
      return persianDate;
    } catch (error) {
      return "";
    }
  },
};
