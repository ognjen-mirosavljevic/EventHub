import mongoose, { Schema } from "mongoose";

const User = new Schema({
    firstname : {
        type: String,
        required : true
    },
    lastname : {
        type : String,
        required : true
    },
    username : {
        type : String,
        required : true,
        unique : true,
        trim : true
    },
    password : {
        type : String,
        required : true
    },
    role : {
        type : String,
        enum: ['visitor', 'organizer', 'admin'],
        default : 'visitor',
        required : true
    },
    blocked : {
        type : Boolean,
        default : false
    }
})

export default mongoose.model('UserModel', User, 'users');