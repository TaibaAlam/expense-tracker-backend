import mongoose, { Schema } from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";


const userSchema = new Schema({
    username: {
        type: String, 
        required: true,
        unique: true
    },
    // take full name, profile picture
    //in profile picture take the user's name initiak and create a avatyar for that like for Taiiiiiba Alam use (TA)
    email: {
        type: String,
        required: true, 
        unique: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true
    },
    refreshToken: {
        type: String
    },
    //add expense array here
    expenses: [{
        type: Schema.Types.ObjectId,
        ref: "Expense",
    }]
}, {timestamps: true});


userSchema.pre("save", async function(){
    if(!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
})

userSchema.methods.passwordChecking = async function(password){
    console.log(password);
    console.log(this.password);
    const result = await bcrypt.compare(password, this.password);
    console.log(result);
    return result;
} 

userSchema.methods.generateAccessToken = async function() {
    try {
        return jwt.sign(
        {_id: this._id},
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRE
        }
    )
    } catch (error) {
        console.log("error in accessToken generation: ", error);
        throw new ApiError(401, "error in accessToken generation");
    }
}

userSchema.methods.generateRefreshToken = async function() {
    try {
            return jwt.sign(
            {_id: this._id},
            process.env.REFRESH_TOKEN_SECRET,
            {
                expiresIn: process.env.REFRESH_TOKEN_EXPIRE
            }
        )
    } catch (error) {
        console.log("error in refreshToken generation.", error);
        throw new ApiError(401, "error in refreshToken generation.");
    }
}

export const User = mongoose.model("User", userSchema);