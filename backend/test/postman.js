const { once } = require("node:events");
const assert = require("node:assert/strict");
const { promisify } = require("node:util");
const { MongoMemoryServer } = require("mongodb-memory-server-core");
const mongoose = require("mongoose");
const newman = require("newman");
const connectDatabase = require("../src/config/db");

async function run() {
  const mongo = await MongoMemoryServer.create({ binary: { version: "8.3.16" } });
  let server;
  try {
    process.env.MONGODB_URI = mongo.getUri("daybook_test");
    process.env.CLIENT_ORIGIN = "http://127.0.0.1:5500";
    await connectDatabase();
    server = require("../src/app").listen(0, "127.0.0.1");
    await once(server, "listening");
    const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
    const blocked = await fetch(baseUrl + "/health", {
      headers: { Origin: "https://blocked.invalid" },
    });
    assert.equal(blocked.status, 403);
    assert.equal(blocked.headers.get("access-control-allow-origin"), null);

    const summary = await promisify(newman.run)({
      collection: require("../Daybook.postman_collection.json"),
      envVar: [{ key: "baseUrl", value: baseUrl }],
      reporters: ["cli"],
      timeoutRequest: 5000,
    });
    if (summary.run.failures.length) process.exitCode = 1;
  } finally {
    server?.close();
    await mongoose.disconnect();
    await mongo.stop();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
