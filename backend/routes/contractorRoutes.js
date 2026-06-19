import express from "express"

import protect from "../middleware/authMiddleware.js"
import allowRoles from "../middleware/roleMiddleware.js"

import {
    contractorDashboard,
    createJob,
    getMyJobs,
    updateJob,
    getJobApplicants,
    updateApplicationStatus,
    generateJobDescription,
    getRankedApplicants
} from "../controllers/contractorController.js"

const router = express.Router()

// Contractor Dashboard
router.get(
    "/dashboard",
    protect,
    allowRoles("CONTRACTOR"),
    contractorDashboard
)

// Create New Job
router.post(
    "/job/create",
    protect,
    allowRoles("CONTRACTOR"),
    createJob
)

// Get Contractor Jobs
router.get(
    "/jobs",
    protect,
    allowRoles("CONTRACTOR"),
    getMyJobs
)

// Update Job
router.put(
    "/job/:id",
    protect,
    allowRoles("CONTRACTOR"),
    updateJob
)

// Get Applicants Of Particular Job
router.get(
    "/job/:jobId/applicants",
    protect,
    allowRoles("CONTRACTOR"),
    getJobApplicants
)

// Accept / Reject Labour Application
router.put(
    "/application/:applicationId",
    protect,
    allowRoles("CONTRACTOR"),
    updateApplicationStatus
)

// Generate AI Job Description (AI Phase 3)
router.post(
    "/generate-description",
    protect,
    allowRoles("CONTRACTOR"),
    generateJobDescription
)

// Get Ranked Applicants (AI Phase 4)
router.get(
    "/job/:jobId/ranked-applicants",
    protect,
    allowRoles("CONTRACTOR"),
    getRankedApplicants
)

export default router