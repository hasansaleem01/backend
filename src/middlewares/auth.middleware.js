import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError} from "../utils/ApiError.js";
import jwt from "jsonwebtoken"
import { User } from "../models/user.models.js";

export const verifyJWT = asyncHandler(async(req,_,next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace(/^Bearer\s+/i, "").trim()
    
    
        if(!token){
            throw new ApiError(401, "unauthorized rquest")
        }
    
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
    
       const user = await User.findById(decodedToken?._id).select("-password -refreshToken")
    
       if(!user){
        //TODO discuus about frontend 
        throw new ApiError(401, "Invalid Access Token")
       }
    
       req.user = user;
       next()
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid AccessToken ")
    }


})