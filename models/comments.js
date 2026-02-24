const mongoose=require("mongoose");

const commentSchema=mongoose.Schema({
    ticket_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Ticket"
    },
    user_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    comment: {
        type: String,
        required: true
    }
},{timestamps: true});

module.exports=mongoose.model("Comment", commentSchema);