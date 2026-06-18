import Job from "../models/Job.js"
import Application from "../models/Application.js"
import { callHFModel } from "../services/aiService.js"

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



// Labour Dashboard
export const labourDashboard = async (req, res) => {

    try {

        const labourId = req.user._id

        const totalApplications = await Application.countDocuments({
            labour: labourId
        })

        const acceptedJobs = await Application.countDocuments({
            labour: labourId,
            status: "ACCEPTED"
        })

        const pendingApplications = await Application.countDocuments({
            labour: labourId,
            status: "PENDING"
        })

        res.status(200).json({
            success: true,
            dashboard: {
                totalApplications,
                acceptedJobs,
                pendingApplications
            }
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}



// Get Available Jobs
export const getAvailableJobs = async (req, res) => {

    try {

        const jobs = await Job.find({
            status: "OPEN"
        })
        .populate("contractor", "fullName phone location")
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



// Apply For Job
export const applyForJob = async (req, res) => {

    try {

        const labourId = req.user._id

        const { jobId } = req.params

        // Check Job Exists
        const job = await Job.findById(jobId)

        if (!job) {

            return res.status(404).json({
                success: false,
                message: "Job not found"
            })

        }

        // Check Already Applied
        const alreadyApplied = await Application.findOne({
            labour: labourId,
            job: jobId
        })

        if (alreadyApplied) {

            return res.status(400).json({
                success: false,
                message: "Already applied for this job"
            })

        }

        // Create Application
        const application = await Application.create({
            labour: labourId,
            job: jobId
        })

        res.status(201).json({
            success: true,
            message: "Job application submitted successfully",
            application
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}



// Get My Applications
export const getMyApplications = async (req, res) => {

    try {

        const labourId = req.user._id

        const applications = await Application.find({
            labour: labourId
        })
        .populate({
            path: "job",
            populate: {
                path: "contractor",
                select: "fullName phone"
            }
        })
        .sort({ createdAt: -1 })

        res.status(200).json({
            success: true,
            totalApplications: applications.length,
            applications
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}



// Get Accepted Jobs
export const getAcceptedJobs = async (req, res) => {

    try {

        const labourId = req.user._id

        const acceptedJobs = await Application.find({
            labour: labourId,
            status: "ACCEPTED"
        })
        .populate({
            path: "job",
            populate: {
                path: "contractor",
                select: "fullName phone location"
            }
        })

        res.status(200).json({
            success: true,
            totalAcceptedJobs: acceptedJobs.length,
            acceptedJobs
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}

// Get Recommended Jobs (AI Phase 2)
export const getRecommendedJobs = async (req, res) => {
    try {
        const user = req.user;
        const profileText = `Skills: ${user.skills?.join(", ") || ""}, Experience: ${user.experience || ""}, Location: ${user.location || ""}`;
        
        // Compute embedding for the labour profile
        let labourEmbedding = [];
        const aiResponse = await callHFModel('sentence-transformers/all-MiniLM-L6-v2', { inputs: profileText });
        if (aiResponse.error || !Array.isArray(aiResponse)) {
            return res.status(503).json({ success: false, message: "AI recommendation service is currently unavailable." });
        }
        labourEmbedding = aiResponse;

        // Fetch all open jobs
        const openJobs = await Job.find({ status: "OPEN" }).populate("contractor", "fullName phone location name");

        const scoredJobs = [];

        for (let job of openJobs) {
            let jobEmbedding = job.embedding;
            
            // Fallback for older jobs without embeddings
            if (!jobEmbedding || jobEmbedding.length === 0) {
                const jobText = `Title: ${job.title || ""}, Description: ${job.description || ""}, Skills: ${job.skillsRequired?.join(", ") || ""}, Location: ${job.location || ""}`;
                const jRes = await callHFModel('sentence-transformers/all-MiniLM-L6-v2', { inputs: jobText });
                if (!jRes.error && Array.isArray(jRes)) {
                    jobEmbedding = jRes;
                    job.embedding = jRes;
                    await job.save(); // Save to avoid recomputing next time
                }
            }

            if (jobEmbedding && jobEmbedding.length > 0 && jobEmbedding.length === labourEmbedding.length) {
                const score = cosineSimilarity(labourEmbedding, jobEmbedding);
                scoredJobs.push({
                    job,
                    matchScore: Math.round(score * 100) // Percentage
                });
            }
        }

        // Sort descending by score
        scoredJobs.sort((a, b) => b.matchScore - a.matchScore);

        // Return top 10
        const topMatches = scoredJobs.slice(0, 10);

        res.status(200).json({
            success: true,
            totalRecommendations: topMatches.length,
            recommendations: topMatches
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}