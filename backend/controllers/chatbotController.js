import { callHFModel } from "../services/aiService.js";
import { getFallbackAnswer } from "../services/faqService.js";

// Ask Chatbot
export const askChatbot = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ success: false, message: "Message is required" });
        }

        const prompt = `[INST] You are a helpful and friendly AI assistant for the "Labour Hiring System" platform. 
Your job is to answer questions related to this platform. 
Platform rules:
- Labours can register, create a profile (skills, experience), and apply for jobs.
- Contractors can register, post jobs, and accept/reject labour applications.
- Payment is handled between the contractor and labour directly outside the app (or based on job salary details).
- If you don't know the answer, politely tell the user to contact support.
- Keep your answers short, simple, and easy to understand.

User Question: ${message}

Please provide the answer directly without any conversational filler. [/INST]`;

        const aiResponse = await callHFModel('mistralai/Mistral-7B-Instruct-v0.2', { 
            inputs: prompt,
            parameters: { max_new_tokens: 150, temperature: 0.5 }
        });

        // Try model response; if unavailable, fallback to keyword FAQ
        let answer = "";
        if (!aiResponse.error && Array.isArray(aiResponse) && aiResponse.length > 0) {
            answer = aiResponse[0].generated_text || "";
            if (answer.includes('[/INST]')) {
                answer = answer.split('[/INST]')[1].trim();
            }
        }

        // If model didn't give a usable answer, try FAQ fallback
        if (!answer) {
            const fallback = getFallbackAnswer(message);
            if (fallback) {
                answer = fallback;
            }
        }

        if (!answer) {
            return res.status(503).json({ success: false, message: "Chatbot service is currently unavailable." });
        }

        res.status(200).json({
            success: true,
            reply: answer
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
