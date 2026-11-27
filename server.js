import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import adminRoute from './routes/adminRoute.js'
import doctorRoute from './routes/doctorRoute.js'
import userRoute from './routes/userRoute.js'
import { v2 as cloudinary } from "cloudinary"
import dbConnection from "./utils/dbConnection.js"
//cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

//app config
const app=express()
const PORT=process.env.PORT || 3000

//middlewares
app.use(express.json())
app.use(cors())
dbConnection()

//api endpoint
app.use('/api/admin',adminRoute)
app.use('/api/doctor',doctorRoute)
app.use('/api/user',userRoute)
app.get("/",(req,res)=>{
    res.send("hello"
    )
})
app.listen(PORT,()=>{
    console.log('server activated ');
    
})