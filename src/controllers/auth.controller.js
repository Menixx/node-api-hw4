import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import createHttpError from "http-errors";
import prisma from "../../prisma/client.js";

const SALT_ROUNDS = 10;
const ACCESS_TOKEN_TTL  = "15m";
const REFRESH_TOKEN_TTL = "7d";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 днів у мілісекундах
};

function generateTokens(userId) {
  const accessToken = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL }
  );
  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_TTL }
  );
  return { accessToken, refreshToken };
}

// POST /auth/register
export async function register(req, res) {
  const { username, password, name } = req.body;

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    throw createHttpError(409, "User with this username already exists");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: { username, password: hashedPassword, name },
  });

  const { accessToken, refreshToken } = generateTokens(user.id);

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id },
  });

  res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);

  res.status(201).json({
    user: { id: user.id, username: user.username, name: user.name },
    accessToken,
    refreshToken,
  });
}

// POST /auth/login
export async function login(req, res) {
  const { username, password } = req.body;

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    throw createHttpError(401, "Invalid credentials");
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    throw createHttpError(401, "Invalid credentials");
  }

  const { accessToken, refreshToken } = generateTokens(user.id);

  // Замінити старий refresh token новим
  await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id },
  });

  res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);

  res.json({
    user: { id: user.id, username: user.username, name: user.name },
    accessToken,
    refreshToken,
  });
}

// POST /auth/refresh
export async function refresh(req, res) {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!token) {
    throw createHttpError(401, "Refresh token not provided");
  }

  // Перевірити підпис
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw createHttpError(401, "Invalid or expired refresh token");
  }

  // Перевірити наявність в базі
  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored) {
    throw createHttpError(401, "Refresh token not found");
  }

  // Token rotation: видалити старий, створити новий
  const { accessToken, refreshToken: newRefreshToken } = generateTokens(payload.id);

  await prisma.refreshToken.delete({ where: { token } });
  await prisma.refreshToken.create({
    data: { token: newRefreshToken, userId: payload.id },
  });

  res.cookie("refreshToken", newRefreshToken, COOKIE_OPTIONS);

  res.json({ accessToken, refreshToken: newRefreshToken });
}

// POST /auth/logout
export async function logout(req, res) {
  await prisma.refreshToken.deleteMany({ where: { userId: req.user.id } });
  res.clearCookie("refreshToken");
  res.json({ message: "Logged out successfully" });
}

// GET /auth/me
export async function getMe(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, username: true, name: true, createdAt: true },
  });
  res.json(user);
}
