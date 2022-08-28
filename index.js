const app = require("./api");
const config = require("./config");

app.listen(config.port, () => {
  console.log(`Server is Running on port ${config.port}`);
});
