import mongoose, { Schema } from "mongoose";

const Event = new Schema({
    title : {
        type : String,
        required : true,
        trim : true
    },
    description : {
        type : String,
        required : true
    },
    category : {
        type : String,
        enum : ['music', 'sport', 'education', 'culture', 'other'],
        required : true
    },
    location : {
        type : String,
        required : true
    },
    date : {
        type : Date,
        required : true
    },
    price : {
        type : Number,
        required : true,
        min : 0
    },
    capacity : {
        type : Number,
        required : true,
        min : 1,
        validate : Number.isInteger
    },
    organizerId : {
        type : Schema.Types.ObjectId,
        ref : 'UserModel',
        required : true
    },
    status : {
        type : String,
        enum : ['pending', 'approved', 'rejected'],
        default : 'pending',
        required : true
    }
});

export default mongoose.model('EventModel', Event, 'events');