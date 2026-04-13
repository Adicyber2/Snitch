import {config} from "./config.js"
import mongoose from "mongoose";

async function connectToDB(){
    await mongoose.connect(config.MONGO_URI)
    .then(()=>{
        console.log("Database is connected successfully");
        
    })
}

export default connectToDB