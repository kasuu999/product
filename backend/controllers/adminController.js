import User from "../models/User.js"
import Job from "../models/Job.js"

export const getAllUsers = async (req, res) => {
   const users = await User.find().select("-password -refreshToken")
   res.json(users)
}

export const getAllJobs = async (req, res) => {
   const jobs = await Job.find()
   res.json(jobs)
}

export const deleteJob = async (req, res) => {
   await Job.findByIdAndDelete(req.params.id)
   res.json({ success: true })
}

export const deleteUser = async (req, res) => {
   const user = await User.findById(req.params.id)

   if (!user) {
      return res.status(404).json({ message: "User not found" })
   }

   await user.deleteOne()
   res.json({ success: true })
}

export const updateUserRole = async (req, res) => {
   const { role } = req.body

   if (!["LABOUR", "CONTRACTOR", "ADMIN"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" })
   }

   const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
   ).select("-password -refreshToken")

   if (!user) {
      return res.status(404).json({ message: "User not found" })
   }

   res.json({ success: true, user })
}
