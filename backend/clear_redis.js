import dotenv from 'dotenv';
import Redis from 'ioredis';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

async function main() {
    console.log('Connecting to Redis...', process.env.REDIS_URL);
    if (!process.env.REDIS_URL) {
        console.log('No REDIS_URL found. Cache must be in memory.');
        return;
    }
    const redis = new Redis(process.env.REDIS_URL);
    await redis.flushall();
    console.log('Redis flushed.');
    process.exit(0);
}
main();
