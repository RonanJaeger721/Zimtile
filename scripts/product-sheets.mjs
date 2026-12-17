import { mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import PDFDocument from "pdfkit";
import data from "../src/data.json" with { type: "json" };

const destination = new URL("../public/product-sheets/", import.meta.url);
await mkdir(destination, { recursive: true });

for (const product of data.products) {
  const sheet = new PDFDocument({
    size: "A4",
    margins: { top: 46, right: 48, bottom: 48, left: 48 },
    info: { Title: product.name + " | Zimtile product sheet", Author: "Zimtile" },
  });
  const saved = pipeline(
    sheet,
    createWriteStream(new URL(product.slug + ".pdf", destination)),
  );

  sheet.rect(0, 0, sheet.page.width, 7).fill("#E50011");
  sheet.font("Helvetica-Bold").fontSize(12).fillColor("#B8000E").text("ZIMTILE");
  sheet.moveDown(0.35).font("Helvetica").fontSize(10).fillColor("#53534E")
    .text("PRODUCT INFORMATION  /  " + product.categories.map(({ name }) => name).join(" · "));
  sheet.moveDown(1).font("Helvetica-Bold").fontSize(28).fillColor("#171713").text(product.name);
  if (product.sku) {
    sheet.moveDown(0.6).font("Helvetica").fontSize(11).text("Product code  " + product.sku);
  }
  if (product.attributes.length) {
    sheet.moveDown(1.8).font("Helvetica-Bold").fontSize(14).text("Recorded specifications");
    for (const attribute of product.attributes) {
      sheet.moveDown(0.7).font("Helvetica-Bold").fontSize(11).text(attribute.name);
      sheet.font("Helvetica").fontSize(11).text(attribute.value);
    }
  }
  if (product.details) {
    sheet.moveDown(1.8).font("Helvetica").fontSize(11).text(product.details, { lineGap: 3 });
  }
  sheet.moveDown(2).font("Helvetica").fontSize(10).fillColor("#53534E")
    .text("Information from the Zimtile catalogue. Confirm specifications, pricing and availability with your branch.", { lineGap: 3 });
  sheet.moveDown(0.75).fillColor("#B8000E")
    .text("enquiries@zimtile.co.zw", { link: "mailto:enquiries@zimtile.co.zw" });
  sheet.moveDown(0.4).text("View original product listing", { link: product.source });
  sheet.end();
  await saved;
}
console.log(`Generated ${data.products.length} product sheets.`);
