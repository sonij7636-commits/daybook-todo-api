const serverless = require("serverless-http");
const mongoose = require("mongoose");
const serve = serverless(require("../src/app"));
const connect = require("../src/config/db");

let pending;
exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  try {
    if (mongoose.connection.readyState !== 1) {
      pending ??= connect().finally(() => { pending = undefined; });
      await pending;
    }
  } catch {
    return {
      statusCode: 503,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Database unavailable. Please try again later." }),
    };
  }
  const path = event.path.replace(/^\/\.netlify\/functions\/api(?=\/|$)/, "/api");
  return serve({ ...event, path }, context);
};
