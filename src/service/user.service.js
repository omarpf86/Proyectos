import UserDaoMongoDB from "../daos/user.daos.js"

const userDao = new UserDaoMongoDB()

export const getUser = async (email) => {
    try {
        const user = await userDao.getUser(email);
        return user
    } catch (error) {
        throw new Error(error);
    }
};

export const getUserById= async(id)=>{
 try {
   const user = await userDao.getUserById (id) 
   return user
 } catch (error){
    throw new Error (error)
 }
} 



export const register = async (userData) => {
    try {
        const newUser = await userDao.register(userData)
        if (!newUser) return null
        else return newUser    
    }
    catch (error) {
        throw new Error(error);
    }
}

export const login = async (email, password) => {
    try {
        const user = await userDao.login(email, password)
        if (user) return user
        else return null
    }
    catch (error) {
        throw new Error(error)
    }
}