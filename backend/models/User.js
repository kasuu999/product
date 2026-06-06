import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    refreshToken: {
   type: String
},

    fullName: {
        type: String,
       
        resetPasswordToken: String,

resetPasswordExpire: Date,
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
        enum: ["LABOUR", "CONTRACTOR"],
        required: true
    },

    skills: [String],

    location: String,

    experience: Number,

    profileImage: String

}, {
    timestamps: true
})

const User = mongoose.model("User", userSchema)
console.log(userSchema)
export default User