import mongoose from "mongoose"
import { DB_URI } from "../../config/config.service.js"
import { UserModel } from "./model/user.model.js"



export const connectDB = async () =>{
 
    try {
        await mongoose.connect(DB_URI , {serverSelectionTimeoutMS:1000})
        await UserModel.syncIndexes()
        console.log(`DB CONNECT ON SERVER ❤️😂`)
    } catch (error) {
        console.log(`DB NO CONNECT FALID 🤦‍♂️`)
    }


}