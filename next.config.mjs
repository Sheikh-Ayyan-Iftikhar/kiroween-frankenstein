import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default {
  reactStrictMode: true,
  outputFileTracingRoot: __dirname,
};
