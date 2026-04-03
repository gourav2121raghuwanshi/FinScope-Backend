import { JsonDatabase } from "../src/persistence/database.js";
import { config } from "../src/config.js";

const database = new JsonDatabase(config.dataFilePath);
await database.reset();
console.log(`Seeded data file at ${config.dataFilePath}`);
