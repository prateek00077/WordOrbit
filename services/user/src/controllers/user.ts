import { type Request, type Response } from "express";
import User from "../model/user.js";
import jwt from "jsonwebtoken";
import TryCatch from "../utils/trycatch.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import getBuffer from "../utils/datauri.js";
import {v2 as cloudinary} from "cloudinary";

const login = TryCatch(async(req, res, next) => {
    const {email, name, image} = req.body;
    let user = await User.findOne({email});

    if(!user) {
        user = await User.create({
            name,
            email,
            image
        });
    }

    const token = jwt.sign({user}, process.env.JWT_SEC as string,
        {
            expiresIn : "5d"
        }
    )

    res.status(200).json({
        message : "login successful",
        user,
        token
    });
    
});

const myProfile = TryCatch(async(req: AuthenticatedRequest, res, next) => {
    const user = req.user;

    res.status(200).json({user});
});

const getUserProfile = TryCatch(async(req, res, next) => {
    const userId = req.params.id;

    const user = await User.findById(userId);

    if(!user) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    res.status(200).json({user});
});

const updateUser = TryCatch(async(req : AuthenticatedRequest, res, next) => {
    const {name, twitter, linkedin, instagram, bio} = req.body;

    const user = await User.findByIdAndUpdate(req.user?._id, {
        name,
        twitter,
        linkedin,
        instagram,
        bio
    }, {new : true});

    const token = jwt.sign({user}, process.env.JWT_SEC as string,
        {
            expiresIn : "5d"
        }
    );

    res.status(200).json({
        message: "Profile updated successfully",
        user,
        token
    });
});

const updateProfilePic = TryCatch(async(req : AuthenticatedRequest, res : Response, next) => {
    const file = req.file;

    if(!file) {
        return res.status(400).json({
            message : "Please upload file"
        })
    }

    const fileBuffer = getBuffer(file);

    if(!fileBuffer) {
        return res.status(400).json({
            message : "Error processing file"
        })
    };

    const cloudinaryResponse = await cloudinary.uploader.upload(fileBuffer.content as string, {
        folder : "blogs"
    });

    const user = await User.findByIdAndUpdate(req.user?._id, {
        image : cloudinaryResponse.secure_url
    }, {new : true});

    const token = jwt.sign({user}, process.env.JWT_SEC as string,
        {
            expiresIn : "5d"
        }
    );

    res.status(200).json({
        message: "Profile picture updated successfully",
        user,
        token
    });

});

export {
    login,
    myProfile,
    getUserProfile,
    updateUser,
    updateProfilePic
}