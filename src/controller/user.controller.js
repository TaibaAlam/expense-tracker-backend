import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js"
import { ApiResponse } from "../utils/ApiResponse.js";


const registerUser = asyncHandler(async (req, res) => {
    const { username, password, confirmPassword, email } = req.body;

    if(!username || !password || !email || !confirmPassword){
        throw new ApiError(401, "All fields are required.");
    }

    if(!(password == confirmPassword)){
        throw new ApiError(401, "Incorrect password.");
    }

    // bcrypt
    //confirm password bhi legi and match kregi password = confirm password
    const existedUser = await User.findOne({ email });

    if(existedUser){
        throw new ApiError(402, "User with same email exist!");
    }

    const createdUser = await User.create({
        username, 
        email, 
        password
    });

    if(!createdUser){
        console.log("User cannot created.");
    }

    return res.status(200)
    .json(
        new ApiResponse(200, createdUser, "User successfully created!")
    );
})

const loginUser = asyncHandler(async (req, res) => {
    // take email and password from body.
    // validate - email, password.
    // check whether user with same email exist or not.
    // verify password.
    // send response.

    const { email, password } = req.body;

    if(!email || !password){
        throw new ApiError(402, "email and password required.");
    }

    const user = await User.findOne({ email });
    
    if(!user){
        throw new ApiError(401, "Invalid email");
    }

    const passwordChecking = await user.passwordChecking(String(password));
    if(!passwordChecking){
        throw new ApiError(402, "Invalid password.");
    }

    let accessToken;
    let refreshToken;
    const option = {
        httpOnly: true,
        secure: false
    }
    

    try {
        accessToken = await user.generateAccessToken();
        refreshToken = await user.generateRefreshToken();

        if(!accessToken || !refreshToken){
        throw new ApiError(500, "server problem");
        }
        
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });


    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating tokens.");
    }

    return res
    .status(200)
    .cookie("accessToken", accessToken, option)
    .cookie("refreshToken", refreshToken, option)
    .json(
        new ApiResponse(200, user, "user successfully logged in.")
    );
})

const logoutUser = asyncHandler(async (req, res) => {
    const user = req.user;

    user.refreshToken = null
    await user.save({ validateBeforeSave: false });

    const option = {
        httpOnly: true,
        secure: false
    }

    console.log("refreshToken: ", user.refreshToken);

    return res
    .clearCookie("accessToken", option)
    .clearCookie("refreshToken", option)
    .status(200)
    .json(
        new ApiResponse(200, "user successfully logged out.")
    );
})

const deleteUser = asyncHandler(async (req, res) => {

})

const updateUser = asyncHandler(async (req, res) => {
    const { username, password, confirmPassword } = req.body;

    const user = req.user;
    if(!user){
        throw new ApiError(401, "Unauthorized user.");
    }

    let updatedUser;

    if(username){
     updatedUser = await User.findByIdAndUpdate(
        user._id,
        {
            $set: { 
                username: username 
            }
        },
        { returnDocument: 'after' }
     )   
    }

    if(password){
        if(password == confirmPassword){
            updatedUser = await User.findByIdAndUpdate(
                user._id,
                {
                    $set: {
                        password: password
                    }
                },
                { returnDocument: 'after' }
            )
        }
        else{
            throw new ApiError(402, "Invalid password.");
        }
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, updatedUser, "Account successfully updated.")
    )
})

export { registerUser, loginUser, logoutUser, updateUser, deleteUser };