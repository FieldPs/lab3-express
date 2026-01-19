import express from "express";
import morgan from "morgan";
import cors from "cors";

import { rateLimit, checkUserAgent } from "./middleware.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
  const delay = Math.floor(Math.random() * 4000) + 1000; // 1000 - 5000 ms
  setTimeout(() => {
    res.json({ status: "ok", message: `Heavy task completed in ${delay}ms` });
  }, delay);
});

app.get("/fetch-proxy", async (req, res) => {
  try {
    const response = await fetch("https://pokeapi.co/api/v2/pokemon/numel");
    if (!response.ok) throw new Error("Failed to fetch from PokeAPI");
    const data = await response.json();

    const transformedData = {
      pokemon_name: data.name.charAt(0).toUpperCase() + data.name.slice(1),
      stats: {
        height_cm: data.height * 10,
        weight_kg: data.weight / 10,
      },
      skills: data.abilities.map((a) => a.ability.name),
    };

    res.set("X-Powered-By-Student-ID", "6633159421");
    res.json(transformedData);
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

app.get("/stream-file/:filename", checkUserAgent, (req, res) => {
  const filePath = path.join(__dirname, "vault", req.params.filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ status: "error", message: "File not found" });
  }

  const readStream = fs.createReadStream(filePath);
  readStream.pipe(res);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
