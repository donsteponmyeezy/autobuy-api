const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const routes = require("../routes");

morgan.token("body", (request) => JSON.stringify(request.body));

const app = express();

app.use(cors());
app.use(express.json());
app.use(
  morgan(
    ':remote-addr - [:date[clf]] ":method :url" body: :body - :status :res[content-length]'
  )
);
app.use(routes);

module.exports = app;
