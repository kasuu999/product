import Job from "../models/Job.js"
import Application from "../models/Application.js"
import NotificationService from "../services/notificationService.js"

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

        const job = await Job.create({

            contractor: req.user._id,

            title,
            description,
            salary,
            location,
            skillsRequired,
            workersNeeded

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

        if (
            status !== "ACCEPTED" &&
            status !== "REJECTED"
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

        application.status = status

        await application.save()

        // Notification
        if (status === "ACCEPTED") {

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

        if (status === "REJECTED") {

            NotificationService.sendRejectedNotification(
                application.labour,
                application.job
            )

        }

        res.status(200).json({
            success: true,
            message: `Application ${status.toLowerCase()} successfully`,
            application
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}