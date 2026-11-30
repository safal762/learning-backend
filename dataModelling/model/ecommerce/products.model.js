import mongoose from 'mongoose'

const productSchema= new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    productPrice:{
        type:Number,
        required:true,
        default:0
    },
    description:{
        type:String,
        required:true
    },
    productImage:{
        type:String   // here we write type string beacuse we do not store buffer data in our database we sotre it in some third party and request its url so we write here string 
        // buffer data images,vedios,pdf etc
    },
    stock:{
        type:Number,
        default:0
    },
    catogery:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Catogery"
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }
},{timestamps:true})

export const Product=mongoose.model('Product',productSchema)