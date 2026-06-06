import mongoose from "mongoose"

const applicationSchema = new mongoose.Schema({

    labour: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job"
    },

    status: {
        type: String,
        enum: ["PENDING", "ACCEPTED", "REJECTED"],
        default: "PENDING"
    }

}, {
    timestamps: true
})

const Application = mongoose.model("Application", applicationSchema)

export default Application