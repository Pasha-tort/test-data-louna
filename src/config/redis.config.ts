import * as config from "config";
import { IRedisConfig } from "./interfaces";

export const configRedis = config.get<IRedisConfig>("redis");
