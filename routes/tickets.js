const express=require("express");
const router=express.Router();
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const authMiddleware = require("../middlewares/authMiddleware");
const authorizedRoles = require("../middlewares/authorizedRoles");

const Ticket=require("../models/tickets");
const User=require("../models/users");
const Comment=require("../models/comments");

router.post("/", authMiddleware, authorizedRoles("MANAGER", "USER"), async(req,res)=>{
    try{
        const {title,description,priority, userID}=req.body

        if (!title || !description || !["LOW","MEDIUM", "HIGH"].includes(priority) 
        ) {
            return res.status(400).json({message: "Invalid or Missing Fields"});
        }

        const user=userID? await User.findById(userID) : null;

        const ticket=await Ticket({
            title,
            description,
            priority,
            created_by: req.user,
            assigned_to: user?._id
        });

        res.status(201).json({message: "Ticket registered", ticket: ticket.populate("created_by")});
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

router.get("/", authMiddleware, async(req,res)=>{
    try{
        if (req.user.role === "MANAGER") {
            const ticket=await Ticket.find();
            return res.status(200).json({ticket});    
        }
        
        if (req.user.role === "SUPPORT") {
            const ticket=await Ticket.find({assigned_to: req.user.id});
            return res.status(200).json({ticket});
        }

        const ticket=await Ticket.find({assigned_to: req.user.id});
        res.status(200).json({ticket});
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})


router.patch("/:id/assign", authMiddleware, authorizedRoles("MANAGER", "SUPPORT"), async(req,res)=>{
    try{

        const {userID}=req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id) || !mongoose.Types.ObjectId.isValid(userID)) {
            return res.status(400).json({message: "Invalid ObjectID"});
        }

        const user=await User.findById(userID);

        if (!user) {
            return res.status(404).json({message: "User not found"});
        }

        const ticket=await Ticket.findOne({id: req.params.id});

        if (!ticket) {
            return res.status(404).json({message: "Ticket not found"})
        }

        ticket.assigned_to=user;

        ticket.save();

        res.status(200).json({message: "Ticket Assigned", ticket});

    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

router.patch("/:id/status", authMiddleware, authorizedRoles("MANAGER", "SUPPORT"),async(req,res)=>{
    try{
        const {status}=req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({message: "Invalid ObjectID"});
        }

        if (!['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(status)) {
            return res.status(400).json({message: "Invalid Status"});
        }

        const ticket=await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({message: "Ticket not found"});   
        }

        ticket.status=status;

        ticket.save();

        res.status(200).json({message: "Status Updated", ticket});
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

router.delete("/:id", authMiddleware, authorizedRoles("MANAGER"), async(req,res)=>{
    try{
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({message: "Invalid ObjectID"});
        }

        const ticket=await Ticket.findByIdAndDelete(req.params.id);

        if (!ticket) {
            return res.status(404).json({message: "Ticket not found"});
        }

        res.status(200).json({message: "Ticket deleted"});
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

router.post("/:id/comments", authMiddleware, async(req,res)=>{
    try{
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({message: "Invalid ObjectID"});
        }

        const {userID, comment}=req.body;

        if (!userID || !comment) {
            return res.status(400).json({message: "Missing fields"});
        }

        if (!mongoose.Types.ObjectId.isValid(userID)) {
            return res.status(400).json({message: "Invalid ObjectID(User)"});
        }

        const user=await User.findById(userID).populate("role_id");

        const newComment=await Comment.create({
            comment,
            ticket_id: req.params.id,
            user_id: user.id   
        })

        res.status(200).json({message: "Comment added", comment: newComment.populate("user_id")});
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})

router.get("/:id/comments", authMiddleware, async(req,res)=>{
    try{
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({message: "Invalid ObjectID"});
        }

        const comments=await Comment.find({ticket_id: req.params.id}).populate("user_id");

        res.status(200).json({comments});
    }
    catch(err){
        res.status(500).json({message: "Internal Server Error"});
    }
})


module.exports=router;