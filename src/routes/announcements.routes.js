import { Router } from "express";
import {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "../controllers/announcements.controller.js";
import {
  getAnnouncementsValidator,
  idParamValidator,
  createAnnouncementValidator,
  updateAnnouncementValidator,
} from "../validators/announcements.validators.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

/**
 * @swagger
 * /announcements:
 *   get:
 *     summary: Список оголошень (публічний)
 *     tags: [Announcements]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [newest, oldest] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Список оголошень з пагінацією
 */
router.get("/", getAnnouncementsValidator, getAnnouncements);

/**
 * @swagger
 * /announcements/{id}:
 *   get:
 *     summary: Одне оголошення за ID (публічний)
 *     tags: [Announcements]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Оголошення знайдено
 *       404:
 *         description: Не знайдено
 */
router.get("/:id", idParamValidator, getAnnouncementById);

/**
 * @swagger
 * /announcements:
 *   post:
 *     summary: Створити оголошення (потребує авторизації)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, price, category, contactInfo]
 *             properties:
 *               title:       { type: string, minLength: 5, maxLength: 100 }
 *               description: { type: string, minLength: 10 }
 *               price:       { type: number, minimum: 0.01 }
 *               category:    { type: string, enum: [sale, service, job, other] }
 *               contactInfo: { type: string, minLength: 5 }
 *     responses:
 *       201:
 *         description: Створено
 *       401:
 *         description: Не авторизований
 */
router.post("/", authenticate, createAnnouncementValidator, createAnnouncement);

/**
 * @swagger
 * /announcements/{id}:
 *   patch:
 *     summary: Оновити оголошення (тільки власник)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               title:       { type: string, minLength: 5, maxLength: 100 }
 *               description: { type: string, minLength: 10 }
 *               price:       { type: number, minimum: 0.01 }
 *               category:    { type: string, enum: [sale, service, job, other] }
 *               contactInfo: { type: string, minLength: 5 }
 *     responses:
 *       200:
 *         description: Оновлено
 *       401:
 *         description: Не авторизований
 *       403:
 *         description: Немає доступу
 *       404:
 *         description: Не знайдено
 */
router.patch("/:id", authenticate, updateAnnouncementValidator, updateAnnouncement);

/**
 * @swagger
 * /announcements/{id}:
 *   delete:
 *     summary: Видалити оголошення (тільки власник)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Видалено
 *       401:
 *         description: Не авторизований
 *       403:
 *         description: Немає доступу
 *       404:
 *         description: Не знайдено
 */
router.delete("/:id", authenticate, idParamValidator, deleteAnnouncement);

export default router;
