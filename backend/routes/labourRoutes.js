import express from "express"

import protect from "../middleware/authMiddleware.js"
import allowRoles from "../middleware/roleMiddleware.js"

import {
    labourDashboard,
    getAvailableJobs,
    applyForJob,
    getMyApplications,
    getAcceptedJobs,
    getRecommendedJobs
} from "../controllers/labourController.js"

const router = express.Router()

// Labour Dashboard
router.get(
    "/dashboard",
    protect,
    allowRoles("LABOUR"),
    labourDashboard
)

// Get All Available Jobs
router.get(
    "/jobs",
    protect,
    allowRoles("LABOUR"),
    getAvailableJobs
)

// Apply For Job
router.post(
    "/job/:jobId/apply",
    protect,
    allowRoles("LABOUR"),
    applyForJob
)

// Get My Applications
router.get(
    "/applications",
    protect,
    allowRoles("LABOUR"),
    getMyApplications
)

// Get Accepted Jobs
router.get(
    "/accepted-jobs",
    protect,
    allowRoles("LABOUR"),
    getAcceptedJobs
)

// Get Recommended Jobs (AI Phase 2)
router.get(
    "/recommended-jobs",
    protect,
    allowRoles("LABOUR"),
    getRecommendedJobs
)

export default router