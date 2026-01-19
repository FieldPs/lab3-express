import express from "express";
import morgan from "morgan";
import cors from "cors";
import rateLimit from "./rateLimitMiddleware.js";

const app = express();
const PORT = 8080;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(rateLimit);

app.get("/scan", (req, res) => {
  const token = req.query.token;
  if (token === "admin") {
    res.json({ status: "authorized", clearance: "high" });
  } else {
    res.status(401).json({ status: "unauthorized" });
  }
});

app.get("/health", (req, res) => {
  const memoryUsage = process.memoryUsage();
  const memoryInMB = Math.round((memoryUsage.rss / 1024 / 1024).toFixed(2));

  res.json({
    status: "ok",
    uptime: process.uptime(),
    memory: memoryInMB + " MB",
    timestamp: new Date(),
  });
});

app.get("/heavy-task", (req, res) => {
  const delay = Math.floor(Math.random() * 4000) + 3000; // 3000 - 7000 ms
  setTimeout(() => {
    res.json({ status: "ok", message: `Heavy task completed in ${delay}ms` });
  }, delay);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
