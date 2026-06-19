import bcrypt from "bcryptjs"
import crypto from "crypto"
import User from "../models/User.js"
import { sendMail }from "../services/mailService.js"
import upload
from "../middleware/uploadMiddleware.js"
import {
   generateAccessToken,
   generateRefreshToken
}
from "../services/jwtService.js"
import jwt from "jsonwebtoken"

const sanitizeUser = (user) => {
    const obj = user.toObject ? user.toObject() : { ...user }
    delete obj.password
    delete obj.refreshToken
    return obj
}

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
}

export const register = async (req, res) => {
    console.log('Register body:', req.body);

    try {

        const {
            fullName,
            email,
            password,
            role
        } = req.body

        const existingUser = await User.findOne({ email })

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await User.create({
            fullName,
            email,
            password: hashedPassword,
            role
        })

        res.status(201).json({
            success: true,
            accessToken: generateAccessToken(user),
            user: sanitizeUser(user)
        })

    } catch (error) {

        res.status(500).json({
            message: error.message
        })

    }
}

export const login = async (req, res) => {

    try {

        const { email, password } = req.body

        const user = await User.findOne({ email })

        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials"
            })
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        )

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials"
            })
        }

    const accessToken =
generateAccessToken(user)

const refreshToken =
generateRefreshToken(user)

user.refreshToken = refreshToken

await user.save()

res.cookie(
    "refreshToken",
    refreshToken,
    cookieOptions
)

res.status(200).json({
    success: true,
    accessToken,
    user: sanitizeUser(user)
})

    } catch (error) {

        res.status(500).json({
            message: error.message
        })

    }
}
export const refreshToken = async (
   req,
   res
) => {
    console.log(req.cookies)

   try {

      const token =
      req.cookies.refreshToken

      if (!token) {

         return res.status(401).json({
            message: "No refresh token"
         })

      }

      const decoded = jwt.verify(
         token,
         process.env.JWT_REFRESH_SECRET
      )

      const user = await User.findById(
         decoded.id
      )

      if (!user || user.refreshToken !== token) {
         return res.status(401).json({
            message: "Invalid refresh token"
         })
      }

      const accessToken =
      generateAccessToken(user)

      res.status(200).json({
         success: true,
         accessToken
      })

   } catch (error) {

      res.status(401).json({
         message: "Invalid refresh token"
      })

   }
}
export const resetPassword = async (
   req,
   res
) => {

   try {

      const { token } = req.params

      const { password } = req.body

      const user =
      await User.findOne({

         resetPasswordToken: token,

         resetPasswordExpire: {
            $gt: Date.now()
         }

      })

      if (!user) {

         return res.status(400).json({

            message:
            "Invalid or expired token"

         })

      }

      const hashedPassword =
      await bcrypt.hash(password, 10)

      user.password = hashedPassword

      user.resetPasswordToken =
      undefined

      user.resetPasswordExpire =
      undefined

      await user.save()

      res.status(200).json({

         success: true,

         message:
         "Password reset successful"

      })

   } catch (error) {

      res.status(500).json({

         message: error.message

      })

   }

}
export const forgotPassword = async (
   req,
   res
) => {

   try {

      const { email } = req.body

      const user =
      await User.findOne({ email })

      if (!user) {

         return res.status(404).json({

            message: "User not found"

         })

      }

      const resetToken =
      crypto.randomBytes(32)
      .toString("hex")

      user.resetPasswordToken =
      resetToken

      user.resetPasswordExpire =
      Date.now() + 10 * 60 * 1000

      await user.save()

      const resetUrl =
`${process.env.CLIENT_URL || process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password/${resetToken}`

      await sendMail(

         email,

         "Reset Password",

         `Reset Link: ${resetUrl}`

      )

      res.status(200).json({

         success: true,

         message:
         "Reset link sent to email"

      })

   } catch (error) {

      res.status(500).json({

         message: error.message

      })

   }

}
export const logout = async (req, res) => {
   try {
      const token = req.cookies.refreshToken

      if (token) {
         try {
            const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET)
            await User.findByIdAndUpdate(decoded.id, { refreshToken: null })
         } catch {
            // ignore invalid token
         }
      }

      res.clearCookie("refreshToken", cookieOptions)

      res.status(200).json({
         success: true,
         message: "Logged out successfully"
      })
   } catch (error) {
      res.status(500).json({
         message: error.message
      })
   }
}

export const uploadProfileImage =
async (req, res) => {

   try {

      if (!req.file?.path) {
         return res.status(400).json({
            message: "No image uploaded"
         })
      }

      const user =
      await User.findByIdAndUpdate(

         req.user._id,

         {
            profileImage:
            req.file.path
         },

         { new: true }

      ).select("-password -refreshToken")

      res.status(200).json({

         success: true,

         user

      })

   } catch (error) {

      res.status(500).json({

         message: error.message

      })

   }

}
export default refreshToken