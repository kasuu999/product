import express from "express"

import {
   getAllUsers,
   getAllJobs,
   deleteJob
}
from "../controllers/adminController.js"

import protect from "../middleware/authMiddleware.js"

import roleMiddleware
from "../middleware/roleMiddleware.js"

const router =
express.Router()

router.use(
   protect,
   roleMiddleware("ADMIN")
)

router.get(
   "/users",
   getAllUsers
)

router.get(
   "/jobs",
   getAllJobs
)

router.delete(
   "/job/:id",
   deleteJob
)

export default router