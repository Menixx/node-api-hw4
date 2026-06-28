import { Router } from "express";
import { register, login, refresh, logout, getMe } from "../controllers/auth.controller.js";
import { registerValidator, loginValidator, refreshValidator } from "../validators/auth.validators.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Реєстрація нового користувача
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password, name]
 *             properties:
 *               username: { type: string, minLength: 3, maxLength: 30 }
 *               password: { type: string, minLength: 6 }
 *               name:     { type: string, minLength: 2 }
 *     responses:
 *       201:
 *         description: Користувача створено, повертає токени
 *       409:
 *         description: Username вже зайнятий
 */
router.post("/register", registerValidator, register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Вхід користувача
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Успішний вхід, повертає токени
 *       401:
 *         description: Невірні дані
 */
router.post("/login", loginValidator, login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Оновлення access токена
 *     tags: [Auth]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200:
 *         description: Нова пара токенів
 *       401:
 *         description: Невалідний refresh token
 */
router.post("/refresh", refreshValidator, refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Вихід з системи
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Успішний вихід
 *       401:
 *         description: Не авторизований
 */
router.post("/logout", authenticate, logout);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Профіль поточного користувача
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Дані користувача
 *       401:
 *         description: Не авторизований
 */
router.get("/me", authenticate, getMe);

export default router;
