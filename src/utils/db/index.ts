import * as postgres from "postgres";
import { configDB } from "../../config/db.config";

// `${configDB.type}://${configDB.user}:${configDB.password}@${configDB.host}:${configDB.port}/${configDB.database}`
export const sql = postgres({
  username: configDB.user,
  password: configDB.password,
  host: configDB.host,
  port: configDB.port,
  database: configDB.database,
});
