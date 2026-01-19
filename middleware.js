const ipTracker = new Map();

export const rateLimit = (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const LIMIT = 5;
  const WINDOW_TIME = 10000; // 10 seconds

  // Initialize or get IP data
  if (!ipTracker.has(ip)) {
    console.log(`[New IP] Request from: ${ip}`);
    // Create new entry
    ipTracker.set(ip, {
      count: 1,
      startTime: now,
    });

    // Auto Reset: Clear data after window time to prevent memory leak
    setTimeout(() => {
      ipTracker.delete(ip);
    }, WINDOW_TIME);

    next();
  } else {
    const data = ipTracker.get(ip);
    console.log(`[Existing IP] Request from: ${ip} | Count: ${data.count + 1}`);

    // Check limit
    if (data.count >= LIMIT) {
      // Calculate remaining time in seconds
      const timePassed = now - data.startTime;
      const remainingTime = Math.ceil((WINDOW_TIME - timePassed) / 1000);

      return res.status(429).json({
        status: 429,
        message: "Too Many Requests",
        remainingTime: remainingTime > 0 ? remainingTime : 0,
      });
    }

    // Increment count
    data.count++;
    next();
  }
};

export const checkUserAgent = (req, res, next) => {
  const userAgent = req.get("User-Agent") || "";
  if (userAgent.includes("Postman") || userAgent.includes("Insomnia")) {
    next();
  } else {
    res.status(403).json({ status: "forbidden", message: "Access denied" });
  }
};
