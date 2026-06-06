import User from "../models/User.js"
import Job from "../models/Job.js"

export const getAllUsers =
async (req, res) => {

   const users =
   await User.find()

   res.json(users)

}

export const getAllJobs =
async (req, res) => {

   const jobs =
   await Job.find()

   res.json(jobs)

}

export const deleteJob =
async (req, res) => {

   await Job.findByIdAndDelete(
      req.params.id
   )

   res.json({
      success: true
   })

}