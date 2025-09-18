import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// --- Connexion MongoDB ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Mongo connecté"))
  .catch(err => console.error(err));

// --- Modèle Utilisateur ---
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  email: { type: String, unique: true },
  passwordHash: String,
  rank: { type: String, default: "user" },
  avatarUrl: String
});

const User = mongoose.model("User", userSchema);

// --- Créer un compte ---
app.post("/api/auth/signup", async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email déjà utilisé" });

    const hash = await bcrypt.hash(password, 10);
    const user = new User({ username, email, passwordHash: hash });
    await user.save();

    res.json({ message: "Compte créé" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Se connecter ---
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Utilisateur introuvable" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: "Mot de passe incorrect" });

    const token = jwt.sign(
      { id: user._id, username: user.username, rank: user.rank },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token, user: { username: user.username, rank: user.rank } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Route protégée de test ---
app.get("/api/profile", verifyToken, (req, res) => {
  res.json({ user: req.user });
});

function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "Token manquant" });
  try {
    req.user = jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Token invalide" });
  }
}

app.listen(process.env.PORT, () => {
  console.log(`🚀 Serveur lancé sur le port ${process.env.PORT}`);
});
