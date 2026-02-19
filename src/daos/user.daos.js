import { UserModel } from "../models/user.model.js";

export default class UserDaoMongoDB {

    async getUser(email, password) {
        try {
            const user = await UserModel.findOne({ email })
            if (user) return user
            else return null
        }
        catch (error) {
            throw new Error(error.message) 
        }
    }

    async getUserById (id){
        try{
            const user = await UserModel.findById(id)
            if (user) return user
            else return null
        }
        catch (error){
            throw new Error (error.message)
        }
    }

    async register(user) {
        try {
            const { email } = user
            const existUser = await UserModel.findOne({ email })
            if (!existUser) return await UserModel.create(user)
            else return null
        }
        catch (error) {
            throw new Error(error.message)
        }
    }

    async login(email,password) {
        try {
            const userRegister = await UserModel.findOne({ email }) //porque no va la llave?
            if (userRegister.password===password) {   
                return userRegister
            }
            else return null
        }
        catch (error) {
            throw new Error(error.message)
        }  
    }
   

}