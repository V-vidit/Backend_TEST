const mongoose=require("mongoose");

const usersSchema=mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },

    role_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Roles",
        required: true
    }
},{timestamps: true});

module.exports=mongoose.model("User", usersSchema);