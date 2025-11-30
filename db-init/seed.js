import { sql } from "./client.js";

export async function runSeed() {
  console.log("Seeding users...");

  await sql.begin(async (tx) => {
    await tx`
      INSERT INTO users (username, balance)
      VALUES
        ('alice', 100.50),
        ('bob', 75.25),
        ('charlie', 50.00)
      ON CONFLICT (username) DO NOTHING;
    `;

    console.log("Users seeded.");

    // Products
    console.log("Seeding products...");
    await tx`
      INSERT INTO products (name, price, quantity)
      VALUES
        ('Magic Sword', 25.50, 10),
        ('Healing Potion', 10.75, 20),
        ('Shield', 15.30, 15),
        ('Mana Elixir', 8.25, 30)
      ON CONFLICT (name) DO NOTHING;
    `;

    console.log("Products seeded.");
  });

  console.log("Seeding completed.");
}
