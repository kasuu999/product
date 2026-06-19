import Job from "../models/Job.js"
import Application from "../models/Application.js"
import NotificationService from "../services/notificationService.js"
import { callHFModel } from "../services/aiService.js"

import { io }
from "../server.js"

// Contractor Dashboard
export const contractorDashboard = async (req, res) => {

    try {

        const contractorId = req.user._id

        // Total Jobs Posted
        const totalJobs = await Job.countDocuments({
            contractor: contractorId
        })

        // Active Jobs
        const activeJobs = await Job.countDocuments({
            contractor: contractorId,
            status: "OPEN"
        })

        // Total Applications
        const contractorJobs = await Job.find({
            contractor: contractorId
        }).select("_id")

        const jobIds = contractorJobs.map(
            (job) => job._id
        )

        const totalApplications =
            await Application.countDocuments({
                job: { $in: jobIds }
            })

        res.status(200).json({
            success: true,
            dashboard: {
                totalJobs,
                activeJobs,
                totalApplications
            }
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}




// Create Job
export const createJob = async (req, res) => {

    try {

        const {
            title,
            description,
            salary,
            location,
            skillsRequired,
            workersNeeded
        } = req.body

        // AI Phase 2: Compute embedding for the job
        const jobText = `Title: ${title || ""}, Description: ${description || ""}, Skills: ${skillsRequired?.join(", ") || ""}, Location: ${location || ""}`
        let embedding = []
        try {
            const aiResponse = await callHFModel('sentence-transformers/all-MiniLM-L6-v2', { inputs: jobText })
            if (!aiResponse.error && Array.isArray(aiResponse)) {
                embedding = aiResponse
            }
        } catch (e) {
            console.error("Failed to generate job embedding:", e)
        }

        const job = await Job.create({

            contractor: req.user._id,

            title,
            description,
            salary,
            location,
            skillsRequired,
            workersNeeded,
            embedding

        })

        res.status(201).json({
            success: true,
            message: "Job created successfully",
            job
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}




// Get Contractor Jobs
export const getMyJobs = async (req, res) => {

    try {

        const jobs = await Job.find({
            contractor: req.user._id
        })
        .sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            totalJobs: jobs.length,
            jobs
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}




// Update Job
export const updateJob = async (req, res) => {

    try {

        const { id } = req.params

        const job = await Job.findById(id)

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            })
        }

        if (job.contractor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized"
            })
        }

        const updatedJob = await Job.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        )

        res.status(200).json({
            success: true,
            job: updatedJob
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}




// Get Applicants Of Particular Job
export const getJobApplicants = async (req, res) => {

    try {

        const { jobId } = req.params

        // Check Job Exists
        const job = await Job.findById(jobId)

        if (!job) {

            return res.status(404).json({
                success: false,
                message: "Job not found"
            })

        }

        // Check Ownership
        if (
            job.contractor.toString() !==
            req.user._id.toString()
        ) {

            return res.status(403).json({
                success: false,
                message: "Unauthorized"
            })

        }

        const applicants = await Application.find({
            job: jobId
        })
        .populate(
            "labour",
            "fullName email phone location skills experience"
        )
        .sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            totalApplicants: applicants.length,
            applicants
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}




// Accept / Reject Application
export const updateApplicationStatus = async (req, res) => {

    try {

        const { applicationId } = req.params

        const { status } = req.body

        const normalizedStatus = String(status || "").toUpperCase()

        if (
            normalizedStatus !== "ACCEPTED" &&
            normalizedStatus !== "REJECTED"
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid status"
            })

        }

        const application =
            await Application.findById(applicationId)
            .populate("labour")
            .populate("job")

        if (!application) {

            return res.status(404).json({
                success: false,
                message: "Application not found"
            })

        }

        // Verify Job Owner
        if (
            application.job.contractor.toString() !==
            req.user._id.toString()
        ) {

            return res.status(403).json({
                success: false,
                message: "Unauthorized"
            })

        }

        application.status = normalizedStatus

        await application.save()

        // Notification
        if (normalizedStatus === "ACCEPTED") {

            NotificationService.sendAcceptedNotification(
                application.labour,
                application.job
            )

        }
        io.emit("jobAccepted", {

    message:
    "Your application accepted",

    jobId:
    application.job._id

})

        if (normalizedStatus === "REJECTED") {

            NotificationService.sendRejectedNotification(
                application.labour,
                application.job
            )

        }

        res.status(200).json({
            success: true,
            message: `Application ${normalizedStatus.toLowerCase()} successfully`,
            application
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}

// Generate Job Description (AI Phase 3)
export const generateJobDescription = async (req, res) => {
    try {
        const { title, category, location, salary, salaryType, requirements, jobType } = req.body;

        const prompt = `[INST] You are an expert HR recruiter. Write a clear, professional, and concise job description in simple English for the following daily-wage/contract job:
Title: ${title || 'Labour Job'}
Category: ${category || 'General'}
Location: ${location || 'Not specified'}
Job Type: ${jobType || 'Daily'}
Salary: ${salary || 'Negotiable'} ${salaryType || ''}
Requirements/Skills: ${requirements || 'Hardworking and reliable'}

Please only return the job description text, without any introductory or concluding remarks. [/INST]`;

        const aiResponse = await callHFModel('mistralai/Mistral-7B-Instruct-v0.2', { 
            inputs: prompt,
            parameters: { max_new_tokens: 300, temperature: 0.7 }
        });

        if (aiResponse.error || !Array.isArray(aiResponse) || aiResponse.length === 0) {
            return res.status(503).json({ success: false, message: "AI generation service is currently unavailable." });
        }

        let generatedText = aiResponse[0].generated_text || "";
        if (generatedText.includes('[/INST]')) {
            generatedText = generatedText.split('[/INST]')[1].trim();
        }

        res.status(200).json({
            success: true,
            description: generatedText
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// Helper for Cosine Similarity
const cosineSimilarity = (vecA, vecB) => {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

// Candidate Ranking (AI Phase 4)
export const getRankedApplicants = async (req, res) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ success: false, message: "Job not found" });
        }

        if (job.contractor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Unauthorized" });
        }

        const applicants = await Application.find({ job: jobId })
            .populate("labour", "fullName email phone location skills experience");

        if (applicants.length === 0) {
            return res.status(200).json({ success: true, totalApplicants: 0, applicants: [] });
        }

        let jobEmbedding = job.embedding;
        if (!jobEmbedding || jobEmbedding.length === 0) {
            const jobText = `Title: ${job.title || ""}, Description: ${job.description || ""}, Skills: ${job.skillsRequired?.join(", ") || ""}, Location: ${job.location || ""}`;
            const aiRes = await callHFModel('sentence-transformers/all-MiniLM-L6-v2', { inputs: jobText });
            if (!aiRes.error && Array.isArray(aiRes)) {
                jobEmbedding = aiRes;
                job.embedding = aiRes;
                await job.save();
            }
        }

        const rankedApplicants = [];
        for (let app of applicants) {
            let matchScore = 0;
            if (jobEmbedding && jobEmbedding.length > 0) {
                const labour = app.labour;
                const profileText = `Skills: ${labour.skills?.join(", ") || ""}, Experience: ${labour.experience || ""}, Location: ${labour.location || ""}`;
                const lRes = await callHFModel('sentence-transformers/all-MiniLM-L6-v2', { inputs: profileText });
                if (!lRes.error && Array.isArray(lRes) && lRes.length === jobEmbedding.length) {
                    const score = cosineSimilarity(jobEmbedding, lRes);
                    matchScore = Math.round(score * 100);
                }
            }
            rankedApplicants.push({
                ...app.toObject(),
                matchScore
            });
        }

        rankedApplicants.sort((a, b) => b.matchScore - a.matchScore);

        res.status(200).json({
            success: true,
            totalApplicants: rankedApplicants.length,
            applicants: rankedApplicants
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}