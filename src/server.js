import http from "node:http";
import { createApp } from "./app.js";
import { config } from "./config.js";

const { handler } = await createApp(config);

const server = http.createServer(handler);

server.listen(config.port, config.host, () => {
  console.log(`Finance backend listening on http://${config.host}:${config.port}`);
});
