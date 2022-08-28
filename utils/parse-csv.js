const separators = /[,;]/g;
const quotes = /"/g;

module.exports = function (csv, parse) {
  const [columnsLine, ...lines] = csv.split("\n");
  const columns = columnsLine
    .split(separators)
    .map((c) => c.replace(quotes, ""));
  const data = lines.map((l) =>
    l.split(separators).map((d) => d.replace(quotes, ""))
  );

  return data
    .map((d) => d.reduce((res, v, ix) => ({ ...res, [columns[ix]]: v }), {}))
    .map(parse);
};
