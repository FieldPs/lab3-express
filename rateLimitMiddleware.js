const rateLimit = (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const windowMs = 10000; // 10 seconds
  const maxRequests = 5;

  if (!global.requestCounts) {
    global.requestCounts = new Map();
  }

  const client = global.requestCounts.get(ip) || { count: 0, startTime: now };

  if (now - client.startTime > windowMs) {
    // Reset window
    client.count = 1;
    client.startTime = now;
  } else {
    client.count++;
  }

  global.requestCounts.set(ip, client);

  if (client.count > maxRequests) {
    return res
      .status(429)
      .json({ status: "error", message: "Too many requests" });
  }

  next();
};

export default rateLimit;
