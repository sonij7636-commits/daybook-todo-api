import { createRequire } from "node:module";
import { once } from "node:events";

// Resolve the API and its database driver from the backend installation.
const backend = createRequire(new URL("../../backend/package.json", import.meta.url));

export default async function setup({ provide }) {
  const { MongoMemoryServer } = backend("mongodb-memory-server-core");
  const mongo = await MongoMemoryServer.create({ binary: { version: "8.3.16" } });
  const mongoose = backend("mongoose");
  await mongoose.connect(mongo.getUri("react_test"));
  const server = backend("./src/app").listen(0, "127.0.0.1");
  await once(server, "listening");
  provide("api", `http://127.0.0.1:${server.address().port}/api`);
  return async () => {
    server.close();
    await mongoose.disconnect();
    await mongo.stop();
  };
}
