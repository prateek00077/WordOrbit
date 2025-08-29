import { json, type NextFunction, type Request, type Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

interface IUser extends Document {
    _id: string,
    name: string,
    email: string,
    image: string,
    instagram: string,
    twitter: string,
    linkedin: string,
    bio : string
}

export interface AuthenticatedRequest extends Request{
    user? : IUser
}

export const isAuth = async(req: AuthenticatedRequest, res: Response, next: NextFunction) : Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                message : "Please login "
            });
            return ;
        }

        const token = authHeader.split(" ")[1];

        const decodedToken = jwt.verify(token as string, process.env.JWT_SEC as string) as JwtPayload;

        if(!decodedToken || !decodedToken.user) {
            res.status(401).json({
                message : "Invalid token "
            });
            return ;
        }

        req.user = decodedToken.user;
        next();
    } catch (error) {
        console.log("Authentication error ");
        res.status(401).json({
            message : "Authentication error"
        });
    }
}