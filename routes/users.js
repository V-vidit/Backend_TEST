const express=require("express");
const router=express.Router();
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const authMiddleware = require("../middlewares/authMiddleware");
const authorizedRoles = require("../middlewares/authorizedRoles");

const User=require("../models/users");
const Role=require("../models/roles");

router.post("/", authMiddleware, authorizedRoles("MANAGER"), async(req,res)=>{
    try{
        const {name,email,password,role}=req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({message: "Missing Fields"});
        }

        const user=await User.findOne({email});

        if (user) {
            return res.status(409).json({message: "User already exists"});
        }

        const hashedPassword=await bcrypt.hash(password,12);

        const userRole=await Role.findOne({name: role});

        await User.create({
            name,
            email,
            password: hashedPassword,
            role_id: userRole._id
        });

        const newUser=await User.find({email}).populate("role_id").select("-password");

        res.status(201).json({newUser});
        
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

router.get("/", authMiddleware, authorizedRoles("MANAGER"), async(req,res)=>{
    try{
        const users=await User.find().populate("role_id");

        res.status(200).json({users});
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

module.exports=router;