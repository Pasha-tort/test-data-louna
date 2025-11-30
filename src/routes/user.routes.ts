import { FastifyInstance } from "fastify";
import { cacheGetProducts } from "../middlewares";
import { getUsers } from "../services/user.service";

export async function usersRoutes(app: FastifyInstance) {
  app.get("/", { preHandler: cacheGetProducts }, async (request, reply) => {
    reply.header("Content-Type", "application/json");

    const users = await getUsers();
    reply.send(users);
  });
}
