// Side-effect module: German default error messages for every schema.
import { config } from "zod";
import de from "zod/v4/locales/de.js";

config(de());
