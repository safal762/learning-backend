import mongoose,{Schema} from 'mongoose'

const commentsSchcema=new Schema({
    video:{
        type:Schema.Types.ObjectId,
        ref:"Video"
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
    content:{
        type:String,
        required:true
    }
},{timestamps:true})

export const Comment=mongoose.model("Comment",commentsSchcema)