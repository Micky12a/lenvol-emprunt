// Usage : node scripts/hash-pin.mjs 1234  → affiche le hash à coller dans la table staff
import { scryptSync, randomBytes } from "crypto";
const pin = process.argv[2];
if (!pin) { console.log("Usage : node scripts/hash-pin.mjs 1234"); process.exit(1); }
const salt = randomBytes(8).toString("hex");
console.log(salt + ":" + scryptSync(pin, salt, 32).toString("hex"));
