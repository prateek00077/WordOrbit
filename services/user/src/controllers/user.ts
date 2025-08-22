import { type Request, type Response } from "express";
import User from "../model/user.js";
import jwt from "jsonwebtoken";

const login = async(req : Request, res: Response) => {
    const {email, name} = req.body;

    let user = await User.findOne({email});

    if(!user) {
        try {
            user = await User.create({
                name,
                email
            });

            const token = jwt.sign({user}, process.env.JWT_SEC as string,
                {
                    expiresIn : "5d"
                }
            )

            res.status(200).json({
                message : "login successful",
                user,
                token
            })

        } catch (error: any) {
            res.status(500).json({
                message : error.message
            });
        }
    }
}

export {
    login,
}