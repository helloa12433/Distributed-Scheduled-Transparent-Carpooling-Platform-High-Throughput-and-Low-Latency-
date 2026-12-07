const { redis } = require("./client");

const acquireLock = async (key) => {
  const token = require("crypto").randomUUID();

  const result = await redis.set(key, token, {
    NX: true,
    EX: 30
  });

  if (result !== "OK") {
    throw new Error("Ride is currently locked. Please try again.");
  }

  return token;
};

const releaseLock = async (key, token) => {
  const script = `
    if redis.call("GET", KEYS[1]) == ARGV[1] then
      return redis.call("DEL", KEYS[1])
    else
      return 0
    end
  `;

  await redis.eval(script, {
    keys: [key],
    arguments: [token]
  });
};

module.exports = {
  acquireLock,
  releaseLock
};