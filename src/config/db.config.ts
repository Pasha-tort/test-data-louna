import * as config from "config";
import { IDBConfig } from "./interfaces";

export const configDB = config.get<IDBConfig>("db");
