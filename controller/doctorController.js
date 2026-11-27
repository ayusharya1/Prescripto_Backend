import doctorModel from "../models/doctorModel.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import appointmentModel from "../models/appointmentModel.js";
import items from "razorpay/dist/types/items.js";
const changeAvailability=async(req,res)=>{
    try {
        const {docId}=req.body
        const docData=await doctorModel.findById(docId)
        await doctorModel.findByIdAndUpdate(docId,{available:!docData.available})
        res.json({success:true,message:'Availability Changed'})
    }  catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
const getAllDoctors=async(req,res)=>{
    try {
        const doctors=await doctorModel.find({}).select(['-password','-email'])
        res.json({success:true,doctors})
    }  catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//Api for doctor login
const loginDoctor=async (req,res) => {
    try {
        const {email,password}=req.body
        const doctor=await doctorModel.findOne({email})
        if(!doctor){
            return res.json({success:false,message:"Invalid Credentials"})

        }
        const isMatch=await bcrypt.compare(password,doctor.password)
        if(isMatch){
            const token=jwt.sign({id:doctor._id},process.env.JWT_SECRET)
            res.json({success:true,token})
        }
        else{
            res.json({success:false,message:"Invalid Credentials"})
        }
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to get doctor appointments for doctor pannel
const appointmentDoctor=async (req,res) => {
    try {
        const docId=req.doctor.id
        const appointments=await appointmentModel.find({docId})
        res.json({success:true,appointments})
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to mark appointment completed for doctor pannel
const appointmentComplete=async (req,res) => {
    try {
        const docId=req.doctor.id
        const appointmentId=req.body
        const appointmentData=await appointmentModel.findById(appointmentId)  
        if(appointmentData && appointmentData.docId===docId){
            await appointmentModel.findByIdAndUpdate(appointmentId,{isCompleted:true})
            return res.json({success:true,message:"Appointment Completed"})
        }
        else{
            return res.json({success:false,message:"Mark failed"})
        }
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to mark appointment cancel for doctor pannel
const appointmentCancel=async (req,res) => {
    try {
        const docId=req.doctor.id
        const appointmentId=req.body
        const appointmentData=await appointmentModel.findById(appointmentId)  
        if(appointmentData && appointmentData.docId===docId){
            await appointmentModel.findByIdAndUpdate(appointmentId,{cancelled:true})
            return res.json({success:true,message:"Appointment Cancelled"})
        }
        else{
            return res.json({success:false,message:"cancellation failed"})
        }
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}

//API to get dashboard data for doctor pannel
const doctorDashboard=async (req,res) => {
    try {
        const docId=req.doctor.id
        const appointments=appointmentModel.findById({docId})  
        let earnings=0
        appointments.map((item)=>{
            if(item.isCompleted || item.payment){
                earnings+=item.amount
            }
        })
        let patients=[]
           appointments.map((item)=>{
            if(!patients.includes(item.userId)){
                patients.push(item.userId)
            }
        })
        const dashData={
            earnings,
            appointments:appointments.length,
            patients:patients.length,
            latestAppointments:appointments.reverse().slice(0,5)

        }
        res.json({success:true,dashData})
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to get doctor profile for doctor panel
const getProfileData=async(req,res)=>{
   try {
      const docId=req.doctor.id
      const doctorData=await doctorModel.findById(docId).select("-password")
      res.json({success:true,doctorData})
   } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to update doctor profile
const updateProfile=async(req,res)=>{
   try {
     const {fees,address,available} =req.body
     const docId=req.doctor.id
     let parsedAddress = {};
    if (address) {
      parsedAddress =
        typeof address === "string" ? JSON.parse(address) : address;
    }

     await doctorModel.findByIdAndUpdate(docId,{fees,available,address:parsedAddress})
     res.json({success:true,message:"Profile Updated"})
   } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}

export {changeAvailability,getAllDoctors,loginDoctor,appointmentDoctor,appointmentCancel,appointmentComplete,doctorDashboard,getProfileData,updateProfile}