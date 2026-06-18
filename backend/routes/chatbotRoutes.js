import express from "express";
import protect from "../middleware/authMiddleware.js";
import { askChatbot } from "../controllers/chatbotController.js";

const router = express.Router();

// Both roles can access the chatbot
router.post("/ask", protect, askChatbot);

export default router;
