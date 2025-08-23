import express from "express";
import { getUserProfile, login, myProfile, updateProfilePic, updateUser } from "../controllers/user.js";
import { isAuth } from "../middleware/auth.js";
import uploadFile from "../middleware/multer.js";

const router = express.Router();

router.post('/login', login);
router.get('/me', isAuth, myProfile);
router.get('/user/:id', getUserProfile);
router.post('/user/update', isAuth, updateUser);
router.post('/user/update/pic', isAuth, uploadFile, updateProfilePic);

export default router;