import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    refreshToken: {
        type: String
    },

    fullName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    phone: {
        type: String
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["LABOUR", "CONTRACTOR", "ADMIN"],
        required: true
    },

    resetPasswordToken: String,
    resetPasswordExpire: Date,

    skills: [String],

    location: String,

    experience: Number,

    profileImage: String

}, {
    timestamps: true
})

const User = mongoose.model("User", userSchema)

export default User
