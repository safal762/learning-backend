import mongoose from 'mongoose'

const hosptitalSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    }
}, { timestamps: true })

export const Hospital = mongoose.model('Hospital', doctorSchema)