import mongoose from "mongoose";
import 'dotenv/config'
const DBconnection=async()=>{
    await mongoose.connect(process.env.MONGODB_URI).then(()=>{
        console.log("connected to mongoose");
    }).catch((err)=>console.log(err)
    )
}
export default DBconnection