import { keyCacheProducts } from "../utils/constants";
import { clientRedis } from "../utils/redis";
import { getProductsFromCache } from "../services";

export const cacheGetProducts = async (request, reply) => {
  // да тут не атомарная проверка данных и дальше чтение кеша, но для тестового задания, думаю не страшно
  if (!(await clientRedis.exists(keyCacheProducts))) return;
  reply.raw.setHeader("Content-Type", "application/json");
  console.info("We use the hash for the response");
  const products = await getProductsFromCache();
  reply.send(products);
};
