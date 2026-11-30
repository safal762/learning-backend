import mongoose from 'mongoose'

// creating a schema 
// schema is a blueprint , plan of how data or information is organized and structured
const userSchema= new mongoose.Schema({
    username:{   // here we can write username:string as datatype but if we use {} we can have acess of its many propeties 
        type:String,
        required:true,
        unique:true,
        lowercase:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
    },
    password:{
        type:String,
        required:true
    }
},{timestamps:true}) // here timestamps true add the two schema options createdat and updatedat

// model is a constructuer build form blueprint  
export const User= mongoose.model('User',userSchema)