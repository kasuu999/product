import Job from "../models/Job.js"



export const getAllJobs =
async (req, res) => {

   try {

      const page =
      Number(req.query.page) || 1

      const limit =
      Number(req.query.limit) || 5

      const keyword =
      req.query.keyword
      ? {
         title: {
            $regex:
            req.query.keyword,

            $options: "i"
         }
      }
      : {}

      const category =
      req.query.category
      ? {
         category:
         req.query.category
      }
      : {}

      const query = {

         ...keyword,

         ...category

      }

      const total =
      await Job.countDocuments(query)

      const jobs =
      await Job.find(query)

      .skip((page - 1) * limit)

      .limit(limit)

      .sort({
         createdAt: -1
      })

      res.status(200).json({

         success: true,

         total,

         currentPage: page,

         totalPages:
         Math.ceil(total / limit),

         jobs

      })

   } catch (error) {

      res.status(500).json({

         message: error.message

      })

   }

}



// Get Single Job
export const getSingleJob = async (req, res) => {

    try {

        const { jobId } = req.params

        const job = await Job.findById(jobId)
            .populate(
                "contractor",
                "fullName phone location"
            )

        if (!job) {

            return res.status(404).json({
                success: false,
                message: "Job not found"
            })

        }

        res.status(200).json({
            success: true,
            job
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}



// Delete Job
export const deleteJob = async (req, res) => {

    try {

        const { jobId } = req.params

        const job = await Job.findById(jobId)

        if (!job) {

            return res.status(404).json({
                success: false,
                message: "Job not found"
            })

        }

        // Only Owner Contractor Can Delete
        if (
            job.contractor.toString() !==
            req.user._id.toString()
        ) {

            return res.status(403).json({
                success: false,
                message: "Unauthorized"
            })

        }

        await job.deleteOne()

        res.status(200).json({
            success: true,
            message: "Job deleted successfully"
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}