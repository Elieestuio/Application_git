import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect("mongodb://127.0.0.1:27017/debats")
  .then(() => console.log("MongoDB connecté"))
  .catch((err) => console.error(err));

app.use("/api/auth", authRoutes);

app.listen(5000, () => console.log("Serveur démarré sur http://localhost:5000"));