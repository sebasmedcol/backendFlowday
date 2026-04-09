import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { env } from "../config/env.js";

const signToken = (userId) =>
  jwt.sign({ sub: userId }, env.jwtSecret, {
    expiresIn: "7d"
  });

export const register = async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ message: "Email, password y name son requeridos." });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: "El usuario ya existe." });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ email, password: hashed, name });
  const token = signToken(user._id.toString());

  return res.status(201).json({
    token,
    user: { id: user._id, email: user.email, name: user.name, role: user.role }
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !user.password) {
    return res.status(401).json({ message: "Credenciales invalidas." });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ message: "Credenciales invalidas." });
  }

  const token = signToken(user._id.toString());
  return res.json({
    token,
    user: { id: user._id, email: user.email, name: user.name, role: user.role }
  });
};
