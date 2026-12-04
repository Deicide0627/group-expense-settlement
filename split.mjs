import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { settle } from "./core.mjs";
export { settle };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const data = JSON.parse(readFileSync(process.argv[2], "utf8"));
    console.log(JSON.stringify(settle(data.people, data.expenses, data.repayments), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
