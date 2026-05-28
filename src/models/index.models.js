const mongoose = require("mongoose");

// * connecting plugins
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
mongoose.plugin(mongoosePaginate);
mongoose.plugin(aggregatePaginate);

// * schemas
const cachedReportsSchema = require("./schema/cachedReports.schema");
const visitsSchema = require("./schema/visits.schema");
const issuedBillsSchema = require("./schema/issuedBills.schema");

// * export
module.exports = {
  cachedReports: cachedReportsSchema,
  visits: visitsSchema,
  issuedBills: issuedBillsSchema,
};
