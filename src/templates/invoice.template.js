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
  <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
  <html lang="fa">
    <head>
      <meta charset="UTF-8" />
      <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta http-equiv="X-UA-Compatible" content="IE=edge" />
      <title>فاکتور</title>
      <style>
      body,h1,h2,h3,p{margin:0;padding:0}
      .main-body{margin:0;padding:0;font-family:sans-serif;direction:rtl;text-align:right}
      .container{line-height:1.6;color:#333;max-width:1200px;min-width:720px;margin:0 auto;padding:10px}
      header{background-color:#00a329;color:#fff;text-align:center;padding:10px}
      .top-invoice-container::after{content:"";clear:both;display:table}
      .top-item{float:right;width:48%;padding:6px 0;margin:6px 1%;text-align:center;background-color:#f0f0f0}
      .invoice-details{background-color:#fff;padding:20px;border-radius:5px;box-shadow:0 0 10px rgba(0,0,0,.1);margin-top:10px}
      table{width:100%;border-collapse:collapse;border:2px solid #ccc;margin-top:20px;direction:rtl}
      td,th{padding:10px;text-align:right;border-bottom:1px solid #ddd}th{background-color:#01b92f;color:#fff}
      .total{margin-top:20px;text-align:right;font-weight:700}footer{text-align:center;margin-top:20px;color:#777}
      tfoot{background-color:#ddd}
      </style>
    </head>
    <body class="main-body">
      <header>
        <h1>فاکتور</h1>
      </header>
  
      <div class="container">
        <div class="invoice-details">
          <div class="top-invoice-container">
            <div class="top-item">
              <p>
                <strong>شماره پیگیری:</strong>
                ${data[0]?.bill_key}
              </p>
            </div>
            <div class="top-item">
              <p>
                <strong>تاریخ صدور:</strong>
                ${parseDate(data[0].bill_date)}
              </p>
            </div>
  
            <div class="top-item">
              <p>
                <strong> مشخصات: </strong>
                ${data[0].customers_first_name} ${
    data[0].customers_last_name
  } - ${data[0].customers_id_no} 
              </p>
            </div>
            <div class="top-item">
              <p>
                <strong>آدرس پروژه:</strong>
                ${data[0].proj_address}
              </p>
            </div>
          </div>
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
              <td>${j + 1}</td>
              <td>${i.cost_desc}</td>
              <td>${i.cost_quantity}</td>
              <td> - </td>
              <td>${parseNumber(i.cost_price)}</td>
              <td>${parseNumber(
                parseInt(i.cost_price, 10) * parseFloat(i.cost_quantity)
              )}</td>
              <td>${parseNumber(i.cost_discount)}</td>
              <td>${parseNumber(i.cost_avarez)}</td>
              <td>${
                (totalAmount +=
                  parseInt(i.cost_price, 10) * parseFloat(i.cost_quantity) -
                    parseInt(i.cost_discount) +
                    parseInt(i.cost_avarez) || true) &&
                parseNumber(
                  parseInt(i.cost_price, 10) * parseFloat(i.cost_quantity) -
                    parseInt(i.cost_discount) +
                    parseInt(i.cost_avarez)
                )
              }</td>
            </tr> 
            `
              )
              .join(" ")}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="8">مبلغ کل</td>
                <td>${parseNumber(totalAmount)}</td>
              </tr>
            </tfoot>
          </table>
  
          <!-- Total -->
          <p class="total">
            <strong> صرفا جهت مشاهده </strong>
          </p>
        </div>
      </div>
      <footer>فاقد ارزش قانونی</footer>
    </body>
  </html>
  `;
};
