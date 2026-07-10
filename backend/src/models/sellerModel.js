const mongoose = require ("mongoose");
const addressSchema = require("../utils/addressSchema");

const sellerSchema = mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref : "User",
        required: true,
        unique :true,
    },
    phone:{
        type: Number,
        required: true,
        unique :true,
    },
    shopname:{
        type: String,
        required: true,
    },
    documents :[{
        type:String
    }],
    address : {
        type:addressSchema,
    },
    status :{
        type:String,
        enum : ["pending","approved","reject"],
        default:"pending",
    },
    razorpayAccountId :{
        type: String,
        default:null,
    },
    rejectionReason: { 
        type: String, 
        default: null 
    },
    earnings:{
        type:Number,
        default:0,
    }

},{timestamps:true});

module.exports = mongoose.model("Seller",sellerSchema)