import postgres from "postgres";

const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, DB_HOST, DB_PORT } =
  process.env;
export const sql = postgres({
  username: POSTGRES_USER,
  password: POSTGRES_PASSWORD,
  host: DB_HOST,
  port: Number(DB_PORT),
  database: POSTGRES_DB,
});
