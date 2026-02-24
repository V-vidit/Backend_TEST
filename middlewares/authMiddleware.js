const jwt=require("jsonwebtoken");
const User=require("../models/users");

const authMiddleware=async(req,res,next)=>{
    try{
        const token=req.cookies?.token;

        if (!token) {
            return res.status(401).json({message: "No token provided"})
        };

        const decoded=await jwt.verify(token, process.env.JWT_SECRET);

        const user=await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({message: "Unauthorized"});
        }

        user.role=decoded.role;

        req.user=user;
        next();

    }
    catch(err){
        res.status(401).json({message: "Unauthorized"});
    }   
}

module.exports=authMiddleware;