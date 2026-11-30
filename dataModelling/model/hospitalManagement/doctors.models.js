import mongoose from 'mongoose'

const doctorSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    qualifaction:{
        type:String,
        required:true
    },
    experianceInYears:{
        type:Number,
        default:0
    },
    hospital:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Hospital"
    }]
},{timestamps:true})

export const Doctor=mongoose.model('Doctor',doctorSchema)