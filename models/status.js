const mongoose=require("mongoose");

const statusSchema=mongoose.Schema({
    ticket_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Ticket",
    },
    old_status: {
        type: String,
        enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
        required: true
    },
    new_status: {
        type: String,
        enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
        required: true
    },
    changed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
},{timestamps: true});

module.exports=mongoose.model("Status", statusSchema);