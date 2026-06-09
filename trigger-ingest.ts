import { runFullIngestion } from "./src/lib/ingestion/index";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  try {
    const result = await runFullIngestion();
    console.log("SUCCESS:", JSON.stringify(result));
    process.exit(0);
  } catch (error) {
    console.error("ERROR:", error);
    process.exit(1);
  }
}

main();
