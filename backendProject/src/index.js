
import connectDb from "./db/index.js";
import express from 'express'
connectDb() // in production grade when we connect the database then something is passed using the promises 
.then(()=>{
        express().listen(process.env.PORT || 5000,()=>{
            console.log(`app is listening at ${process.env.PORT}`)
        })
})
.catch((error)=>{
    console.log("database connection error",error)
})