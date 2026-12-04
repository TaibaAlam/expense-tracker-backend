import mongoose from "mongoose"
import { DB_NAME } from "../constant.js"

const connection = async () => {
        try {
            const db = await mongoose.connect(`${process.env.MONGODB_URL}${DB_NAME}`);
            console.log("MongoDB connected!!");
        } catch (error) {
            console.log("ERROR: ", error);
        }
}

export default connection;