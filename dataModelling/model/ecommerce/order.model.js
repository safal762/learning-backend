import mongoose from "mongoose";
    const orderItemsSchema=new mongoose.Schema({  // here we made a mini model which is only needed for this file 
        productId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Product"
        },
        quantity:{
            type:Number,
            required:true
        }
    })
const orderSchema= new mongoose.Schema({
    orderPrice:{
        type:Number,
        required:true
    },
    customer:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    orderItems:[orderItemsSchema],
    address:{
        type:String,
        required:true
    },
    status:{
        type:String,
        enum:["PENDING","CANCELLED","DELIVERED"], // here the value will be selected between these three values only // this is made for fixed set of constraints 
        default:"PENDING"
    }

},{timestamps:true})

export const Order=mongoose.model("Order",orderSchema)