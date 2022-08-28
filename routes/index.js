const { Router } = require("express");
const promiseHandler = require("../utils/promise-handler");
const CatalogService = require("../services/catalog.service");
const StoreService = require("../services/store.service");

const router = Router();

router.get(
  "/api/catalog",
  promiseHandler(() => new CatalogService().getAll())
);

router.get(
  "/api/address",
  promiseHandler(() => new StoreService().getWalletPubkey())
);

router.post(
  "/api/sell",
  promiseHandler(({ body: { user, mints } }) =>
    new StoreService().sell(user, mints)
  )
);

module.exports = router;
