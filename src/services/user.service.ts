import { sql } from "../utils/db";

export async function getUsers() {
  const users = await sql`SELECT * FROM users`;
  return users;
}
