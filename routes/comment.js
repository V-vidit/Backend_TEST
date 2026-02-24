const express=require("express");
const router=express.Router();
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const authMiddleware = require("../middlewares/authMiddleware");
const checkOwnership = require("../middlewares/checkOwnership");

const Comment=require("../models/comments");

router.patch("/:id", authMiddleware, checkOwnership(Comment, "user_id"),async(req,res)=>{
    try{

        const {comment}=req.body;

        const existingComment=req.resource;

        existingComment.comment=comment;

        existingComment.save();

        res.status(200).json({message: "Comment updated", comment: existingComment});
        
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

router.delete("/:id", authMiddleware, checkOwnership(Comment, "user_id"), async(req,res)=>{
    try{
        const comment=await Comment.findByIdAndDelete(req.params.id);

        res.status(200).json({message: "Comment Deleted Successfully"});
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

module.exports=router;