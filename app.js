import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { errors } from "celebrate";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import announcementsRouter from "./src/routes/announcements.routes.js";
import authRouter from "./src/routes/auth.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cookieParser());

// Swagger
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Announcements API with Auth",
      version: "2.0.0",
      description: "REST API для дошки оголошень з JWT автентифікацією",
    },
    servers: [{ url: `http://localhost:${PORT}` }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/routes/*.js"],
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use("/auth", authRouter);
app.use("/announcements", announcementsRouter);

// Celebrate validation errors → 400
app.use(errors());

// 404
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Error handler
app.use((err, req, res, next) => {
  // http-errors (createHttpError)
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  // Prisma: запис не знайдено
  if (err.code === "P2025") {
    return res.status(404).json({ error: "Not found" });
  }
  // Невалідний JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
  console.log(`Swagger docs:   http://localhost:${PORT}/api-docs`);
});
