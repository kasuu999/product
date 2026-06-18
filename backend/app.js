import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import path from "path"
import { fileURLToPath } from "url"
import otpRoutes from "./routes/otpRoutes.js"

import authRoutes from "./routes/authRoutes.js"
import labourRoutes from "./routes/labourRoutes.js"
import contractorRoutes from "./routes/contractorRoutes.js"
import jobRoutes from "./routes/jobRoutes.js"
import chatbotRoutes from "./routes/chatbotRoutes.js"

import errorMiddleware from "./middleware/errorMiddleware.js"
import adminRoutes from "./routes/adminRoutes.js"
import rateLimit from "express-rate-limit"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

app.use(express.json())

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests"
})

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}))

app.use(helmet())

app.use(morgan("dev"))

app.use(cookieParser())

app.use(limiter)

app.use("/api/otp", otpRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/labour", labourRoutes)
app.use("/api/contractor", contractorRoutes)
app.use("/api/jobs", jobRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/chatbot", chatbotRoutes)

// Serve frontend
const frontendDistPath = path.join(__dirname, "../labour-hiring-frontend/dist");
app.use(express.static(frontendDistPath));

app.get("/*splat", (req, res) => {
  res.sendFile(path.join(frontendDistPath, "index.html"));
});

app.use(errorMiddleware)

export default app