import mongoose from "mongoose"

const jobSchema = new mongoose.Schema({

    contractor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    title: {
        type: String,
        required: true
    },

    description: String,

    salary: Number,

    location: String,

    skillsRequired: [String],

    workersNeeded: Number,

    status: {
        type: String,
        enum: ["OPEN", "CLOSED"],
        default: "OPEN"
    },

    embedding: {
        type: [Number],
        default: []
    }

}, {
    timestamps: true
})

const Job = mongoose.model("Job", jobSchema)

export default Job