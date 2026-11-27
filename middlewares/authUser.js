import jwt from "jsonwebtoken"

//admin authentiation middleware
const authUser=async(req,res,next)=>{
    try {
       const {token}= req.headers
       
       if(!token){
        return res.json({success:false,message:"Not authorised Login Again"})
       }
       const tokenDecode=jwt.verify(token,process.env.JWT_SECRET)
    //    console.log(tokenDecode.id);
       
         req.user = {
      id: tokenDecode.id,
    };
    
       
       next()
    } catch (error) {
        console.log("error ",error);
        res.json({success:false,message:error.message})
    }
}
export default authUser