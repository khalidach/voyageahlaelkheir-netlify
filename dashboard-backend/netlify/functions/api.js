const serverless = require("serverless-http");
const app = require("../../index");

const handler = serverless(app);

module.exports.handler = async (event, context) => {
  console.log("Function invoked for path:", event.path);
  return await handler(event, context);
};
