import path from "node:path";

const projectRoot = process.cwd();

export const config = {
  port: Number.parseInt(process.env.PORT ?? "3000", 10),
  host: process.env.HOST ?? "127.0.0.1",
  dataFilePath: process.env.DATA_FILE_PATH ?? path.join(projectRoot, "data", "database.json"),
};
