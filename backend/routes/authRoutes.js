import express from "express"
import validate from "../middleware/validateMiddleware.js"
import protect from "../middleware/authMiddleware.js"
import upload from "../middleware/uploadMiddleware.js"
import { registerSchema }
from "../validators/authValidator.js"
import {
    register,
    login,
    logout,
    refreshToken,
    forgotPassword,
    resetPassword,
    uploadProfileImage
    
} from "../controllers/authController.js"

const router = express.Router()

router.post(
    "/register",
    validate(registerSchema),
    register
)

router.post("/login", login)

router.post("/logout", logout)

router.post(
   "/refresh-token",
   refreshToken
)
router.post(
   "/forgot-password",
   forgotPassword
)

router.post(
   "/reset-password/:token",
   resetPassword
)
router.post(

   "/profile-image",

   protect,

   upload.single("image"),

   uploadProfileImage

)
export default router