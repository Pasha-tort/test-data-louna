import { HttpError } from "../utils";
import { chain } from "stream-chain";
import { streamArray } from "stream-json/streamers/StreamArray";
import { IProductSkinPort } from "../utils/interfaces";
import { parser } from "stream-json";
import {
  keyCacheProducts,
  keyTempCacheProducts,
  noTradableMinPrice,
  tradableMinPrice,
  TypeTradable,
} from "../utils/constants";
import { clientRedis } from "../utils/redis";
import { configApp } from "../config";
import { sql } from "../utils/db";
import Decimal from "decimal.js";

const encodedData = Buffer.from(
  `${configApp.clientId}:${configApp.clientSecret}`
).toString("base64");

// Generate the Authorization header
const authorizationHeaderString = `Basic ${encodedData}`;

const headers = {
  "Accept-Encoding": "br",
  Authorization: authorizationHeaderString,
};

const tradableTrueParams = new URLSearchParams({
  tradable: "true",
});
const tradableFalseParams = new URLSearchParams({
  tradable: "false",
});
const regex = /^(.*):(?:noTradableMinPrice|tradableMinPrice)$/;

export async function getProducts() {
  console.info("Request to external API");
  await clientRedis.del(keyTempCacheProducts);

  const resA = await fetch(
    `https://api.skinport.com/v1/items?${tradableTrueParams.toString()}`,
    { headers }
  ).catch((e) => {
    console.error(e);
    throw new HttpError(500, "Error request to external API");
  });
  const resB = await fetch(
    `https://api.skinport.com/v1/items?${tradableFalseParams.toString()}`,
    { headers }
  ).catch((e) => {
    console.error(e);
    throw new HttpError(500, "Error request to external API");
  });
  if (!resA.ok || !resB.ok) throw new HttpError(500, "Error external API");

  // используем стримы, что бы обработка была быстрее и все данные сразу писались в наш кеш редис
  const streamA = chain([resA.body, parser(), streamArray()]);
  const streamB = chain([resB.body, parser(), streamArray()]);

  const pipline = clientRedis.pipeline();
  const streamAIterator = async () => {
    for await (const { value } of streamA) {
      const valueWithType = value as IProductSkinPort;
      pipline.hset(
        keyTempCacheProducts,
        `${valueWithType.market_hash_name}:${tradableMinPrice}`,
        valueWithType.min_price
      );
    }
  };
  const streamBIterator = async () => {
    for await (const { value } of streamB) {
      const valueWithType = value as IProductSkinPort;
      pipline.hset(
        keyTempCacheProducts,
        `${valueWithType.market_hash_name}:${noTradableMinPrice}`,
        valueWithType.min_price
      );
    }
  };

  await Promise.all([streamAIterator(), streamBIterator()]);

  await pipline.exec();

  await clientRedis.rename(keyTempCacheProducts, keyCacheProducts);
  await clientRedis.expire(keyCacheProducts, configApp.productsTTLSeconds);
  return getProductsFromCache();
}

export async function getProductsFromCache() {
  const map = new Map<
    string,
    { minTradable?: number; minNoTradable?: number }
  >();
  const all = await clientRedis.hgetall(keyCacheProducts);
  for (const item of Object.entries(all)) {
    // проводим трудные манипуляции с ключом....
    const match = item[0].match(regex);
    const productHash = match ? match[1].trim() : null;
    const parts = item[0].split(":");
    const tradableType = parts[parts.length - 1] as TypeTradable;
    const prev = map.get(productHash) || {};
    map.set(productHash, {
      ...prev,
      [tradableType]: item[1],
    });
  }
  return Array.from(map).map(([key, value]) => ({
    marketHashName: key,
    ...value,
  }));
}

export async function buyProduct(
  userId: number,
  productId: number,
  quantity: number
) {
  return sql.begin(async (tx) => {
    const [user] = await tx`
      SELECT balance
      FROM users
      WHERE id = ${userId}
      FOR UPDATE
    `;
    if (!user) throw new HttpError(404, "User not found");

    const [product] = await tx`
      SELECT price
      FROM products
      WHERE id = ${productId}
      FOR UPDATE
    `;
    if (!product) throw new HttpError(404, "Product not found");
    if (product.quantity < quantity) {
      throw new Error("Not enough product in stock");
    }

    const totalPrice = Number(product.price) * quantity;

    if (user.balance < totalPrice)
      throw new HttpError(409, "Insufficient balance");

    await tx`
      UPDATE users
      SET balance = balance - ${product.price}
      WHERE id = ${userId}
    `;

    await tx`
      UPDATE products
      SET quantity = quantity - ${quantity}
      WHERE id = ${productId}
    `;

    await tx`
      INSERT INTO purchases (user_id, product_id, amount, quantity)
      VALUES (${userId}, ${productId}, ${totalPrice}, ${quantity})
    `;

    const newBalance = new Decimal(user.balance).minus(totalPrice).toNumber();
    return { balance: newBalance };
  });
}

export async function getProductsFromDB() {
  const products = await sql`SELECT * FROM products`;
  return products;
}

export async function getPurchases() {
  const products = await sql`SELECT * FROM purchases ORDER BY created_at DESC`;
  return products;
}
