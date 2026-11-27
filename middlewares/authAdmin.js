import jwt from "jsonwebtoken"

//admin authentiation middleware
const authAdmin=async(req,res,next)=>{
    try {
       const adminToken = req.headers.admintoken
       if(!adminToken){
        return res.json({success:false,message:"Not authorised Login Again"})
       }
       const tokenDecode=jwt.verify(adminToken,process.env.JWT_SECRET)
       if(tokenDecode !==(process.env.ADMIN_EMAIL + process.env.ADMIN_PASSWORD)){//wrong token
        return res.json({success:false,message:"Not authorised Login Again"})
       }
       //if token is valid means the request can pass on
       next()
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
export default authAdmin