module.exports = (data) => {
  const parseDate = (i) =>
    new Date(i).toLocaleDateString("fa-IR", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      numberingSystem: "latn",
    });

  const parseNumber = (n) =>
    parseInt(n, 10)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  let totalAmount = 0;

  return `
<!DOCTYPE html>
  <html lang="fa">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>فاکتور</title>
  
      <style>
      .invoice-dec,body,td,th{text-align:center}@font-face{font-family:Vazirmatn;src:url("../../../../../t/file/font/Vazirmatn-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}body{font-family:Vazirmatn,sans-serif;font-weight:400;background-color:#f8f8f8;margin:0;display:flex;justify-content:center;align-items:center;direction:rtl;padding:0}.invoice-container{width:95%;max-width:1200px;background-color:#fff;border:2px solid #ddd;overflow:hidden;margin:20px}.invoice-header{background-color:#7bb721;color:#fff;padding:5px}.invoice-info-item{float:right;width:48%;padding:6px 0;margin:6px 1%;text-align:center;background-color:#f0f0f0}.invoice-dec,th{background-color:#7bb721;color:#fff}.invoice-info-item>p{margin:4px}.invoice-info::after{content:"";clear:both;display:table}.invoice-items{padding:8px;overflow-x:auto}table{width:100%;border-collapse:collapse;margin-top:10px}td,th{border:1px solid #ddd;padding:12px}.invoice-dec{padding:10px}@media screen and (max-width:700px){.invoice-info-item{float:none;width:98%}table{border:0}.xs-display-none,table thead{display:none}table tr{border-bottom:5px solid #ccc;display:block;margin-bottom:20px}table td{border-bottom:1px solid #ddd;display:block;font-size:18px;text-align:left}table td:before{content:attr(data-label);float:right;font-weight:700}table td:last-child{border-bottom:0}}
      </style>
    </head>
    <body>
      <div class="invoice-container">
        <div class="invoice-header">
          <h1>فاکتور</h1>
        </div>
  
        <div class="invoice-info">
          <div class="invoice-info-item">
            <p><strong>مشخصات:</strong> ${data[0].customers_first_name} ${
    data[0].customers_last_name
  } - ${data[0].customers_id_no} </p>
          </div>
          <div class="invoice-info-item">
            <p><strong>تاریخ صدور:</strong> ${parseDate(data[0].bill_date)}</p>
          </div>
          <div class="invoice-info-item">
            <p><strong>شماره پیگیری:</strong> ${data[0]?.bill_key}</p>
          </div>
          <div class="invoice-info-item">
            <p><strong>شماره برنامه تحویل:</strong> 545815</p>
          </div>
          <div class="invoice-info-item" style="width: 98%">
            <p>
              <strong>آدرس:</strong>
              ${data[0].proj_address}
            </p>
          </div>
        </div>
  
        <div class="invoice-items">
          <table>
            <thead>
              <tr>
                <th>ردیف</th>
                <th>کالا یا خدمات</th>
                <th>تعداد/مقدار</th>
                <th>واحد</th>
                <th>بهای واحد(ریال)</th>
                <th>بهای کل(ریال)</th>
                <th>تخفیف(ریال)</th>
                <th>مالیات و عوارض (ریال)</th>
                <th>مبلغ نهایی</th>
              </tr>
            </thead>
            <tbody>

            ${data
              .map(
                (i, j) => `

                <tr>
                <td data-label="ردیف">
                ${j + 1}
              </td>
                <td data-label="کالا یا خدمات">
                ${i.cost_desc}
              </td>
                <td data-label="تعداد / مقدار">
                ${i.cost_quantity}
                </td>
                <td data-label="واحد">
                  -
                </td>
                <td data-label="بهای واحد(ریال)">
                ${parseNumber(i.cost_price)}
                </td>
                <td data-label="بهای کل(ریال)">
                ${parseNumber(
                  parseInt(i.cost_price, 10) * parseFloat(i.cost_quantity)
                )}
                </td>
                <td data-label="تخفیف(ریال)">
                ${parseNumber(i.cost_discount)}
                </td>
                <td data-label="مالیات و عوارض(ریال)">
                ${parseNumber(i.cost_avarez)}
                </td>
                <td data-label="مبلغ نهایی(ریال)">
                ${
                  (totalAmount +=
                    parseInt(i.cost_price, 10) * parseFloat(i.cost_quantity) -
                      parseInt(i.cost_discount) +
                      parseInt(i.cost_avarez) || true) &&
                  parseNumber(
                    parseInt(i.cost_price, 10) * parseFloat(i.cost_quantity) -
                      parseInt(i.cost_discount) +
                      parseInt(i.cost_avarez)
                  )
                }
                </td>
              </tr>
            `
              )
              .join(" ")}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="8" class="xs-display-none">جمع مبلغ نهایی فاکتور(ریال)</td>
                <td data-label="جمع مبلغ نهایی فاکتور(ریال)">
                ${parseNumber(totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
  
        <div class="invoice-dec">
          <p>
            <strong> فاقد ارزش قانونی</strong>
          </p>
        </div>
      </div>
    </body>
  </html>
  `;
};
