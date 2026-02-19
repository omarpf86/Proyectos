//import mongoose from 'mongoose'
import { Schema, model } from 'mongoose'


const UserSchema = new Schema({
    nombre: {
        type: String,
        required:true
    },
    apellido: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique:true
    },
    age: {
        type: Number,
       // required: true
    },
    password: {
        type: String,
        required: true 
    },
    role: {
        type: String,
        default: 'user'
    },
    isGithub:{
    type: Boolean,
    default: false
    }

})

export const UserModel=model('user1',UserSchema)    