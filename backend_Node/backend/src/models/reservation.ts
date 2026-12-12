import mongoose, { Schema } from "mongoose";

const Reservation = new Schema({
    userId : {
        type : Schema.Types.ObjectId,
        ref : 'UserModel',
        required : true
    },
    eventId : {
        type : Schema.Types.ObjectId,
        ref : 'EventModel',
        required : true
    },
    quantity : {
        type : Number,
        required : true,
        min : 1,
        validate : Number.isInteger
    },
    totalPrice : {
        type : Number,
        required : true,
        min : 0
    },
    createdAt : {
        type : Date,
        default : Date.now,
        required : true
    },
    status : {
        type : String,
        enum : ['active', 'cancelled'],
        default : 'active',
        required : true
    }
})

export default mongoose.model('ReservationModel', Reservation, 'reservations');