import express from "express"
import { registerUser,loginUser, getProfileData, updateProfile, bookAppointment, listAppointment, cancelAppointment, paymentRazorpay, verifyRZP} from "../controller/userController.js"
import authUser from "../middlewares/authUser.js"
import upload from "../middlewares/multer.js"
const userRouter=express.Router()
userRouter.post("/register",registerUser)
userRouter.post("/login",loginUser)
userRouter.get("/get-profile",authUser,getProfileData)
userRouter.put("/update-profile",upload.single("image"),authUser,updateProfile)
userRouter.post("/book-appointment",authUser,bookAppointment)
userRouter.get("/appointments",authUser,listAppointment)
userRouter.post("/cancel-appointment",authUser,cancelAppointment)
userRouter.post("/payment-razorpay",authUser,paymentRazorpay) 
userRouter.post("/verify-razorpay",authUser,verifyRZP) 
export default userRouter