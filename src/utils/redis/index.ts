import Redis from "ioredis";
import { configRedis } from "../../config";

export const clientRedis = new Redis({
  password: configRedis.password,
  host: configRedis.host,
  port: configRedis.port,
});
