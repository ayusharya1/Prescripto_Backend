import express from "express";
import upload from "../middlewares/multer.js";
import {addDoctor,loginAdmin,FetchAllDoctors, appointmentsAdmin, cancelAppointment, adminDashboard} from "../controller/adminController.js"
import authAdmin from "../middlewares/authAdmin.js";
import { changeAvailability } from "../controller/doctorController.js";
const adminRouter=express.Router()

adminRouter.post('/add-doctor',authAdmin,upload.single('image'),addDoctor)
adminRouter.get('/all-doctors',authAdmin,FetchAllDoctors)
adminRouter.put('/change-availability',authAdmin,changeAvailability)
adminRouter.post('/login',loginAdmin)
adminRouter.get('/appointments',authAdmin, appointmentsAdmin)
adminRouter.post('/cancel-appointments',authAdmin, cancelAppointment)
adminRouter.get('/dashboard',authAdmin,adminDashboard)
export default adminRouter