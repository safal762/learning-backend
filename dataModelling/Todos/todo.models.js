import mongoose, { mongo } from "mongoose";

const todoSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true
    },
    completed: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,  // this is a special type of type that we use if we are going to use relation 
        // there are two things for relation type and reference

        ref: "User" // this is reference // we are taking this from user.models.js User inside mongoose.model

    },

    subTodo: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'subTodo'
        }
    ] // array of subtodos 
}, { timestamps: true })

export const Todo = mongoose.model('Todo', todoSchema)