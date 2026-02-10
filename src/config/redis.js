const { createClient } = require("redis");

const host = process.env.REDIS_HOST || "127.0.0.1";
const port = process.env.REDIS_PORT || "6379";

const client = createClient({
  url: `redis://${host}:${port}`
});

client.on("error", (err) => {
  console.error("Redis Error:", err);
});

let connected = false;

const ensureConnected = async () => {
  if (!connected) {
    await client.connect();
    connected = true;
  }
};

module.exports = {
     client, 
     ensureConnected };
