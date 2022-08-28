const path = require("path");
const fs = require("fs");
const config = require("../config");
const parseCSV = require("../utils/parse-csv");
const catalog = parseCSV(
  fs.readFileSync(
    path.join(__dirname, "..", "catalogs", config.catalog),
    "utf-8"
  ),
  ({ price, ...c }) => ({ ...c, price: parseFloat(price) })
);

class CatalogService {
  getAll() {
    return catalog;
  }

  getPrices(mints) {
    return mints.map((mint) => catalog.find((c) => c.mint === mint)?.price);
  }
}

module.exports = CatalogService;
