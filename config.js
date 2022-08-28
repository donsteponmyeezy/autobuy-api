const { config } = require("dotenv");
config();

module.exports = {
  port: process.env.PORT,
  network: process.env.NETWORK,
  catalog: process.env.CATALOG_FILE,
  vault: process.env.VAULT_PUBLIC_KEY,
  payoutPrivateKey: process.env.PAYOUT_PRIVATE_KEY,
};
