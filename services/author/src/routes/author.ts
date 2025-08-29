import express from 'express';
import { isAuth } from '../middlewares/auth.js';
import uploadFile from '../middlewares/multer.js';
import { createBlog, deleteBlog, updateBlog } from '../controller/author.js';
import { isatty } from 'tty';

const router = express.Router();

router.post('/blog/new', isAuth, uploadFile, createBlog);
router.post('/blog/:id', isAuth, uploadFile, updateBlog);
router.delete('/blog/:id', isAuth, deleteBlog);

export default router;