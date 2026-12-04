import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";

const verifyJWT = async (req, res, next) => {
    try {
        const accessToken = req.cookies?.accessToken;
    
        if(!accessToken){
            throw new ApiError(400, "Unuthorized user request.");
        }
    
        const decodedToken = jwt.verify(
            accessToken,
            process.env.ACCESS_TOKEN_SECRET
        )

        const user = await User.findById(decodedToken._id);

        if(!user){
            throw new ApiError(401, "Unauthorized authentication.");
        }

        req.user = user;
        next();
    } catch (error) {
        console.log("Error in verifyJWT: ", error);
    }
}

export default verifyJWT;