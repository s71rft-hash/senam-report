const ExcelJS = require("exceljs");

module.exports = {
  simple: async (e, n) => {
    const {
      fileName = "Report",
      sheetName = "Report",
      title = "گزارش",
      title_color = "F55EE00",
      keys = {},
      values = [],
      option = {},
      addition = null,
    } = e;
    const r = new ExcelJS.Workbook();
    r.creator = "Maziss.ir - S4Rafati";
    const s = Object.keys(keys);
    const i = r.addWorksheet(sheetName, {
      pageSetup: { paperSize: 9, orientation: "landscape" },
      properties: { tabColor: { argb: "F55EE00" } },
      ...(option?.autoFilter && typeof option.autoFilter === "object"
        ? { autoFilter: option.autoFilter }
        : {}),
    });
    i.views = [
      {
        rightToLeft: !0,
        state: "frozen",
        ySplit: 2,
      },
    ];
    i.columns = s.map((e, n) => ({
      header: keys[e],
      key: e,
      width: (option.width && parseInt(option.width[n], 10)) || 20,
      style: {
        font: {
          // name: "B Mitra",
          // family: 1,
          size: 12,
        },
        alignment: { vertical: "middle", horizontal: "center" },
      },
    }));
    values.forEach((e, j) => {
      const n = {};
      s.forEach((t) => {
        typeof option?.func?.[t] === "function"
          ? (n[t] = option.func[t](e, t, j, n))
          : (n[t] = e[t]);
      });
      i.addRow(n);
    });
    i.insertRow(1),
      i.mergeCells(1, 1, 1, s.length),
      (i.getCell("A1").value = title),
      (i.getCell("A1").alignment = {
        vertical: "middle",
        horizontal: "center",
      }),
      (i.getCell("A1").fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: title_color },
      });
    if (typeof addition === "function") addition(i, s);
    n.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ),
      n.setHeader(
        "Content-Disposition",
        `attachment; filename=${fileName}.xlsx`
      ),
      await r.xlsx.write(n),
      n.end();
  },
};
