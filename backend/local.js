const path = require("node:path");
const fs = require("node:fs");
const { once } = require("node:events");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server-core");
const connect = require("./src/config/db");

async function start() {
  const dir = path.join(__dirname, ".local-mongo");
  fs.mkdirSync(dir, { recursive: true });
  const mongo = await MongoMemoryServer.create({
    binary: { version: "8.3.16" },
    instance: { dbPath: dir, storageEngine: "wiredTiger", ip: "127.0.0.1" },
  });
  let server;
  async function stop() {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
    await mongo.stop({ doCleanup: false });
  }
  try {
    process.env.MONGODB_URI = mongo.getUri("todo-list");
    process.env.CLIENT_ORIGIN = "http://127.0.0.1:5500,http://127.0.0.3:5500";
    await connect();
    server = require("./src/app").listen(5000, "127.0.0.1");
    await once(server, "listening");
    console.log("Local API ready at http://127.0.0.1:5000/api");
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
    return stop;
  } catch (error) {
    await stop();
    throw error;
  }
}

if (require.main === module) start().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
module.exports = start;
