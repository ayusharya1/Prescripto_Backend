import validator from "validator"
import bcrypt from "bcrypt"
import userModel from "../models/userModel.js"
import doctorModel from "../models/doctorModel.js"
import jwt from "jsonwebtoken"
import {v2 as cloudinary} from "cloudinary"
import appointmentModel from "../models/appointmentModel.js"
import razorpay from "razorpay"
//API to register User
const registerUser=async(req,res)=>{
    try {
     const {name,email,password}=req.body
     if(!name || !email || !password){
        return res.json({success:false,message:"Missing Details"})
     }
     if(!validator.isEmail(email)){
        return res.json({success:false,message:"Enter a valid Email"})
     }
     if(password.length<8){
        return res.json({success:false,message:"Enter a strong password"})
     }
     //hashing user password
     const salt=await bcrypt.genSalt(10)
     const hashedPassword=await bcrypt.hash(password,salt)
     const userData={name,email,password:hashedPassword}
     const newUser=new userModel(userData)
     const user=await newUser.save()
     const token=jwt.sign({id:user._id},process.env.JWT_SECRET)
     res.json({success:true,token})
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to login User
const loginUser=async(req,res)=>{
    try {
     const {email,password}=req.body
     if(!email || !password){
        return res.json({success:false,message:"Missing Details"})
     }
     if(!validator.isEmail(email)){
        return res.json({success:false,message:"Enter a valid Email"})
     }
     if(password.length<8){
        return res.json({success:false,message:"Enter a strong password"})
     }
     const user=await userModel.findOne({email})
     if(!user){
       return  res.json({success:false,message:"User does not exist"})
     }
     const isMatch=await bcrypt.compare(password,user.password)
     if(isMatch){
        const token=jwt.sign({id:user._id},process.env.JWT_SECRET)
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
//API to get user profile data
const getProfileData=async(req,res)=>{
   try {
      const userId=req.user.id
      const userData=await userModel.findById(userId).select("-password")
      res.json({success:true,userData})
   } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to update user profile
const updateProfile=async(req,res)=>{
   try {
     const {name,phone,address,dob,gender} =req.body
     const userId=req.user.id
     const image=req.file
     if(!name || !phone || !dob || !gender){
      return res.json({success:false,message:"Data Missing"})  
     }
     let parsedAddress = {};
    if (address) {
      parsedAddress =
        typeof address === "string" ? JSON.parse(address) : address;
    }

     await userModel.findByIdAndUpdate(userId,{name,phone,dob,gender,address:parsedAddress})
     if(image){
      //upload image to cloudinary
      const imageUpload=await cloudinary.uploader.upload(image.path,{resource_type:'image'})
      const imageUrl=imageUpload.secure_url
      await userModel.findByIdAndUpdate(userId,{image:imageUrl})
     }
     res.json({success:true,message:"Profile Updated"})
   } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}

//API to book an appointment
const bookAppointment=async (req,res) => {
   try {
      const userId=req.user.id
      const {docId,slotDate,slotTime}=req.body
      
      const doctorData=await doctorModel.findById(docId).select('-password')
   
      
      if(!doctorData.available){
         return res.json({success:false,message:"Doctor Not available"})
      }
      const slots_booked=doctorData.slots_booked
      //checking for paid/confirmed slot availabilty
      if(slots_booked[slotDate] && slots_booked[slotDate].includes(slotTime)){
         return res.json({success:false,message:"Slot Not available"})
      }
      const userData=await userModel.findById(userId).select("-password")
      delete doctorData.slots_booked//hum isliyee isko delete karahe hn kyunki humne upar iski copy banalii h and hum jab save karemge th docData ki ek field banayi h appointment model mein th usseh hum usmein save nhi karna chatee tbhi delete kiyaa phir baad mein wapas daldenge
      const appointmentData={
         userId,docId,userData,doctorData,amount:doctorData.fees,slotTime,slotDate,
         date:Date.now()//current date time stamp to get to know when the booking was done
      }
      const newAppointment=new appointmentModel(appointmentData)
      await newAppointment.save()
      res.json({success:true,message:'Appointment Booked'})
   } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to get user appointments for frontend my-appointments page
const listAppointment=async (req,res) => {
   try {
     const userId=req.user.id
   const appointments=await appointmentModel.find({userId})
   res.json({success:true,appointments})
   } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
//API to cancel appointment
const cancelAppointment=async (req,res) => {
   try {
      const userId=req.user.id
     const {appointmentId} =req.body
     const appointmentData=await appointmentModel.findById(appointmentId)
     //verify appointment user
     if(appointmentData.userId!==userId){
      return res.json({success:false,message:"Unauthorized action"})
     }
     await appointmentModel.findByIdAndUpdate(appointmentId,{cancelled:true})
     //releasing doctor Slot
     const {docId,slotDate,slotTime}=appointmentData
     const doctorData=await doctorModel.findById(docId)
     if(appointmentData.payment){
      let slots_booked=doctorData.slots_booked
      slots_booked[slotDate]=(slots_booked[slotDate] || []).filter(e=>e!=slotTime)
      await doctorModel.findByIdAndUpdate(docId,{slots_booked})
     }
     res.json({success:true,message:"Appointment cancelled"})
   }catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}


const razorpayInstance=new razorpay({
   key_id:process.env.key_id,
   key_secret:process.env.key_secret
})
//API to make payment of appointment using razorpay

const paymentRazorpay=async (req,res) => {
  try {
    const {appointmentId}=req.body
   const appointmentData=await appointmentModel.findById(appointmentId)
   if(!appointmentData || appointmentData.cancelled){
      return res.json({success:false,message:"Appointment cancelled or not found"})
   }
   //creating options for razorpay payment
   const options={
      amount:appointmentData.amount*100,
      currency:process.env.currency,
      receipt:appointmentId
   }
   
   
   //creation of an order
   const order=await razorpayInstance.orders.create(options)
   res.json({success:true,order})
  } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}

//API to verify payment
const verifyRZP=async (req,res) => {
   try {
      const {razorpay_order_id}=req.body
      const orderInfo=await razorpayInstance.orders.fetch(razorpay_order_id)
      console.log(orderInfo);
      if(orderInfo.status==="paid"){
         const appointmentData=await appointmentModel.findById(orderInfo.receipt)
         if(!appointmentData || appointmentData.cancelled){
          return res.json({success:false,message:"Appointment cancelled or not found"})
         }

         // Reserve slot only after successful payment; prevents unpaid bookings from blocking slots.
         const updatedDoctor=await doctorModel.findOneAndUpdate(
          {
            _id:appointmentData.docId,
            [`slots_booked.${appointmentData.slotDate}`]:{$ne:appointmentData.slotTime}
          },
          {
            $push:{[`slots_booked.${appointmentData.slotDate}`]:appointmentData.slotTime}
          },
          {new:true}
         )

         if(!updatedDoctor){
          return res.json({success:false,message:"Slot already booked. Please contact support for refund."})
         }

         await appointmentModel.findByIdAndUpdate(orderInfo.receipt,{payment:true})
         res.json({success:true,message:"Payment Successfull"})
      }
      else{
          res.json({success:false,message:"Payment Failed"})
      }
      
   } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
export {registerUser,loginUser,getProfileData,updateProfile,bookAppointment,listAppointment,cancelAppointment,paymentRazorpay,verifyRZP}