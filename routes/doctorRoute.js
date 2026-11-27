import express from "express";
import { appointmentCancel, appointmentComplete, appointmentDoctor, doctorDashboard, getAllDoctors, getProfileData, loginDoctor, updateProfile } from "../controller/doctorController.js";
import authDoctor from "../middlewares/authDoctor.js";
const doctorRouter=express.Router()

doctorRouter.get('/list',getAllDoctors)
doctorRouter.post('/login',loginDoctor)
doctorRouter.get('/appointments',authDoctor,appointmentDoctor)
doctorRouter.post('/complete-appointment',authDoctor,appointmentComplete)
doctorRouter.post('/cancel-appointment',authDoctor,appointmentCancel)
doctorRouter.get('/dashboard',authDoctor,doctorDashboard)
doctorRouter.get("/get-profile",authDoctor,getProfileData)
doctorRouter.put("/update-profile",authDoctor,updateProfile)
export default doctorRouter