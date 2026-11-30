import mongoose from 'mongoose'

const patientSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    address:{
        type:String,
        required:true
    },
    daginosedAt:{
        type:String,
        required:true
    },
    bloodGroup:{
        type:String,
        required:true
    }
},{timestamps:true})

export const Patient=mongoose.model('Patient',doctorSchema)