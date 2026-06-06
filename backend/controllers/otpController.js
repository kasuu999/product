import Otp from "../models/Otp.js"

import { sendMail }
from "../services/mailService.js"



export const sendOtp = async (
    req,
    res
) => {

    try {

        const { email } = req.body



        // DELETE OLD OTPs
        await Otp.deleteMany({ email })



        // GENERATE NEW OTP
        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString()



        console.log(
            "Generated OTP:",
            otp
        )



        // SAVE OTP FIRST
        const savedOtp =
        await Otp.create({

            email,

            otp,

            expiresAt:
            Date.now() + 5 * 60 * 1000

        })



        console.log(
            "Saved OTP:",
            savedOtp
        )



        // SEND MAIL
        await sendMail(

            email,

            "OTP Verification",

            `Your OTP is ${otp}`

        )



        res.status(200).json({

            success: true,

            message:
            "OTP sent successfully"

        })

    } catch (error) {

        console.log(error)

        res.status(500).json({

            message: error.message

        })

    }

}





export const verifyOtp = async (
    req,
    res
) => {

    try {

        const {
            email,
            otp
        } = req.body



        console.log(
            "VERIFY BODY:",
            req.body
        )



        const existingOtp =
        await Otp.findOne({

            email,

            otp: otp.toString()

        })



        console.log(
            "FOUND OTP:",
            existingOtp
        )



        if (!existingOtp) {

            return res.status(400).json({

                message: "Invalid OTP"

            })

        }



        if (
            existingOtp.expiresAt <
            Date.now()
        ) {

            return res.status(400).json({

                message: "OTP Expired"

            })

        }



        // DELETE OTP AFTER VERIFY
        await Otp.deleteMany({ email })



        res.status(200).json({

            success: true,

            message:
            "OTP Verified Successfully"

        })

    } catch (error) {

        console.log(error)

        res.status(500).json({

            message: error.message

        })

    }

}