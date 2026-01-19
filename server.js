import express from "express";
import morgan from "morgan";
import cors from "cors";

const app = express();
const PORT = 8080;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/scan", (req, res) => {
  const { token } = req.query;

  if (token === "admin") {
    res.json({ status: "authorized", clearance: "high" });
  } else {
    res.json({ status: "unauthorized" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
