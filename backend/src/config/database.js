import {config} from "./config.js"
import mongoose from "mongoose";

async function connectToDB(){
    await mongoose.connect(config.MONGO_URI)
    .then(()=>{
        console.log("Database is successfully connected to there application ");
        
    })
}

export default connectToDB