// Usage: npm run admin:password            makes a strong random password
//        npm run admin:password -- "..."   uses your own (12 characters or more)
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2] ?? randomBytes(12).toString("base64url");
if (password.length < 12) { console.error("Use at least 12 characters."); process.exit(1); }
const N = 2 ** 15, salt = randomBytes(16);
const hash = scryptSync(password.normalize("NFKC"), salt, 32, { N, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });
if (!process.argv[2]) console.log(`Password (save it in a password manager, it is not stored anywhere):\n${password}\n`);
console.log(`Put this in .env and in Vercel:\nADMIN_PASSWORD_HASH=scrypt:${N}:${salt.toString("base64url")}:${hash.toString("base64url")}`);
