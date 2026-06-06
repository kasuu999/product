import Job from "../models/Job.js"
import Application from "../models/Application.js"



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