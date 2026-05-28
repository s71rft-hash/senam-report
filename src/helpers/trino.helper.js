const { Trino } = require("trino-client"),
  trinoConfig = require("../../configs/trino.config"),
  trinoClient = Trino.create(
    trinoConfig[
      process.env.APP_MODE === "development" ? "development" : "production"
    ].auth
  );
module.exports = async (d) => {
  try {
    if (process.env.APP_MODE === "development") console.log(d);
    const a = await trinoClient.query(d),
      b = await a.fold([], (f, a) => {
        const b = f.columns || [],
          c = f.data || [],
          d = c.map((e) => b.reduce((a, b, c) => ((a[b.name] = e[c]), a), {}));
        return [...a, ...d];
      });
    return b;
  } catch (b) {
    throw new Error(b);
  }
};
