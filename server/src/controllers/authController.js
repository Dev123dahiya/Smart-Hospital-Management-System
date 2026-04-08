import User from "../models/User.js";
import PatientProfile from "../models/PatientProfile.js";
import { generateToken } from "../utils/generateToken.js";

export const registerUser = async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const user = await User.create({ name, email, password, role: role || "patient", phone });

  if (user.role === "patient") {
    await PatientProfile.create({ user: user._id });
  }

  res.status(201).json({
    token: generateToken(user._id),
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.json({
    token: generateToken(user._id),
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      specialization: user.specialization
    }
  });
};

export const getMe = async (req, res) => {
  const profile = req.user.role === "patient" ? await PatientProfile.findOne({ user: req.user._id }) : null;
  res.json({ user: req.user, profile });
};
