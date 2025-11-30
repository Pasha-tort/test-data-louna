import * as config from "config";
import { IAppConfig } from "./interfaces";

export const configApp = config.get<IAppConfig>("app");
