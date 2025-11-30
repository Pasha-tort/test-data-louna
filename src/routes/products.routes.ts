import { FastifyInstance } from "fastify";
import {
  buyProduct,
  getProducts,
  getProductsFromDB,
  getPurchases,
} from "../services";
import { cacheGetProducts } from "../middlewares";
import {
  TypeBuySchema,
  validationBuyProduct,
} from "../middlewares/validation-buy-product";

export async function productsRoutes(app: FastifyInstance) {
  app.get("/", { preHandler: cacheGetProducts }, async (request, reply) => {
    reply.header("Content-Type", "application/json");

    const products = await getProducts();
    reply.send(products);
  });
  app.post(
    "/buy",
    { preValidation: validationBuyProduct },
    async (request, reply) => {
      const { userId, productId, quantity } = request.body as TypeBuySchema;

      try {
        const result = await buyProduct(userId, productId, quantity);
        return { balance: result.balance };
      } catch (err: any) {
        return reply.status(400).send({ error: err.message });
      }
    }
  );
  app.get("/db-products", async (request, reply) => {
    reply.header("Content-Type", "application/json");

    const products = await getProductsFromDB();
    reply.send(products);
  });
  app.get("/purchases", async (request, reply) => {
    reply.header("Content-Type", "application/json");

    const products = await getPurchases();
    reply.send(products);
  });
}
