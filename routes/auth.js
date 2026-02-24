const express=require("express");
const router=express.Router();
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");

const User=require("../models/users");
const Role=require("../models/roles");

router.post("/login", async(req,res)=>{
    try{
        const {email,password}=req.body;

        if (!email || !password) {
            return res.status(400).json({message: "Credentials Missing"});
        }

        const user=await User.findOne({email});

        if (!user) {
            return res.status(404).json({message: "User not found"});
        }

        const isMatch=await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({message: "Invalid Credentials"});
        }

        const role=await Role.find({_id:user.role_id});

        const token=await jwt.sign({id: user._id, name: user.name, email: user.email, role: role.name},
            process.env_JWT_SECRET, {expiresIn: '1h'}
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 30*60*1000
        })
        
        res.status(200).json({token});

    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

module.exports=router;