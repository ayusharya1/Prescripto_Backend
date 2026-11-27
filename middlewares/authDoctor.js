import jwt from "jsonwebtoken"

//doctor authentiation middleware
const authDoctor=async(req,res,next)=>{
    try {
       const {dToken}= req.headers
       
       if(!dToken){
        return res.json({success:false,message:"Not authorised Login Again"})
       }
       const tokenDecode=jwt.verify(dToken,process.env.JWT_SECRET)
    //    console.log(tokenDecode.id);
       
         req.doctor = {
      id: tokenDecode.id,
    };
    
       
       next()
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
export default authDoctor