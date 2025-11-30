import Fastify from "fastify";
import { productsRoutes, usersRoutes } from "./routes";
import { DomainError, HttpError } from "./utils";
import { configApp } from "./config";

async function start() {
  const app = Fastify({ logger: true });

  app.setErrorHandler(function (err, request, reply) {
    if (err instanceof HttpError) {
      return reply
        .status(err.status)
        .send({ error: err.message, status: err.status });
    }

    if (err instanceof DomainError) {
      return reply.status(500).send({ error: err.message, status: 500 });
    }

    console.error(err);
    return reply
      .status(500)
      .send({ error: "Internal server error", status: 500 });
  });

  app.register(productsRoutes, { prefix: "/api/products" });
  app.register(usersRoutes, { prefix: "/api/users" });

  try {
    await app.listen({ port: configApp.port });
    console.log("Server started on http://localhost:3000");
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
