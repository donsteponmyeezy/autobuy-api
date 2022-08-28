module.exports = function (callback) {
  return async function (request, response, next) {
    try {
      const result = await callback(request, response);
      response.send(result);
    } catch (error) {
      console.error("error", error);
      next(error);
    }
  };
};
