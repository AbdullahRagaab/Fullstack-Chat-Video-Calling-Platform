import { upsertStreamUser } from "../lib/stream.js";
import { jwtCookieMaxAge, jwtCookieOptions } from "../lib/cookie.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ONBOARDING_FIELDS = ["fullName", "bio", "nativeLanguage", "learningLanguage", "location"];

const isNonEmptyString = (value, max = 200) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

function setAuthCookie(res, userId) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET_KEY, { expiresIn: "7d" });
  res.cookie("jwt", token, { ...jwtCookieOptions, maxAge: jwtCookieMaxAge });
}

export async function signup(req, res) {
  const { email, password, fullName } = req.body ?? {};

  try {
    if (!isNonEmptyString(email, 254) || !isNonEmptyString(password, 128) || !isNonEmptyString(fullName, 80)) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail }).collation({
      locale: "en",
      strength: 2,
    });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists, please use a different one" });
    }

    const idx = Math.floor(Math.random() * 100) + 1; // generate a num between 1-100
    const randomAvatar = `https://avatar.iran.liara.run/public/${idx}.png`;

    const newUser = await User.create({
      email: normalizedEmail,
      fullName: fullName.trim(),
      password,
      profilePic: randomAvatar,
    });

    try {
      await upsertStreamUser({
        id: newUser._id.toString(),
        name: newUser.fullName,
        image: newUser.profilePic || "",
      });
    } catch (error) {
      console.log("Error creating Stream user:", error.message);
    }

    setAuthCookie(res, newUser._id);

    // User#toJSON strips the password hash
    res.status(201).json({ success: true, user: newUser });
  } catch (error) {
    console.log("Error in signup controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body ?? {};

    // typeof checks also block NoSQL-injection payloads such as { "$ne": null }
    if (!isNonEmptyString(email, 254) || !isNonEmptyString(password, 128)) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).collation({
      locale: "en",
      strength: 2,
    });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const isPasswordCorrect = await user.matchPassword(password);
    if (!isPasswordCorrect) return res.status(401).json({ message: "Invalid email or password" });

    setAuthCookie(res, user._id);

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.log("Error in login controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export function logout(req, res) {
  // options must match the ones used to set the cookie, otherwise cross-site cookies are not cleared
  res.clearCookie("jwt", jwtCookieOptions);
  res.status(200).json({ success: true, message: "Logout successful" });
}

export async function onboard(req, res) {
  try {
    const userId = req.user._id;
    const body = req.body ?? {};

    // only these fields can be set here (no email, password, friends, ...)
    const missingFields = ONBOARDING_FIELDS.filter((field) => !isNonEmptyString(body[field], field === "bio" ? 500 : 80));
    if (missingFields.length > 0) {
      return res.status(400).json({ message: "All fields are required", missingFields });
    }

    const update = {};
    for (const field of ONBOARDING_FIELDS) update[field] = body[field].trim();
    if (body.profilePic !== undefined) {
      if (typeof body.profilePic !== "string" || !isHttpUrl(body.profilePic) || body.profilePic.length > 500) {
        return res.status(400).json({ message: "Invalid profile picture URL" });
      }
      update.profilePic = body.profilePic;
    }
    update.isOnboarded = true;

    const updatedUser = await User.findByIdAndUpdate(userId, update, { new: true });

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: updatedUser.profilePic || "",
      });
    } catch (streamError) {
      console.log("Error updating Stream user during onboarding:", streamError.message);
    }

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Onboarding error:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
