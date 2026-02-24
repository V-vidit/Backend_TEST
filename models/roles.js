const mongoose=require('mongoose');

const rolesSchema=mongoose.Schema({
    name: {
        type: String,
        enum: ['MANAGER', 'SUPPORT', 'USER'],
        required: true
    }
});

module.exports=mongoose.model('Roles',rolesSchema);