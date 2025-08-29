import type { AuthenticatedRequest } from "../middlewares/auth.js";
import getBuffer from "../utils/datauri.js";
import { sql } from "../utils/db.js";
import TryCatch from "../utils/trycatch.js";
import { v2 as cloudinary } from "cloudinary";

export const createBlog = TryCatch(async(req: AuthenticatedRequest, res) => {
    const {title, description, blogcontent, category} = req.body;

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

    const cloud = await cloudinary.uploader.upload(fileBuffer.content as string, {
        folder: "blogs",
    });

    const result = await sql`INSERT INTO blogs (title, description, blogcontent, category, image, author)
    VALUES (${title}, ${description}, ${blogcontent}, ${category}, ${cloud.secure_url}, ${req.user?._id}) RETURNING *`;

    return res.status(201).json({
        message: "Blog created successfully",
        blog: result[0]
    });
});

export const updateBlog = TryCatch(async(req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { title, description, blogcontent, category } = req.body;

    const file = req.file;

    const blog = await sql`SELECT * FROM blogs WHERE id = ${id}`;

    if(!blog?.length) {
        res.status(404).json({
            message: "Blog not found"
        });
        return;
    }

    if(blog[0]?.author !== req.user?._id) {
        res.status(401).json({
            message: "You are not authorized to update this blog"
        });
        return;
    }

    let imageUrl = blog[0]?.image;

    if(file) {
        const fileBuffer = getBuffer(file);

        if(!fileBuffer) {
            return res.status(400).json({
                message : "Error processing file"
            })
        };

        const cloud = await cloudinary.uploader.upload(fileBuffer.content as string, {
            folder: "blogs",
        });

        imageUrl = cloud.secure_url;
    }

    const updatedBlog = await sql`UPDATE blogs SET title = ${title || blog[0]?.title}, 
    description = ${description || blog[0]?.description}, 
    blogcontent = ${blogcontent || blog[0]?.blogcontent}, 
    category = ${category || blog[0]?.category}, 
    image = ${imageUrl || blog[0]?.image}
    WHERE id = ${id} RETURNING *`;

    if (updatedBlog.length === 0) {
        return res.status(404).json({
            message: "Blog not found"
        });
    }

    return res.status(200).json({
        message: "Blog updated successfully",
        blog: updatedBlog[0]
    });
});

export const deleteBlog = TryCatch(async(req: AuthenticatedRequest, res) => {
    const { id } = req.params;

    const blog = await sql`SELECT * FROM blogs WHERE id = ${id}`;

    if(!blog?.length) {
        res.status(404).json({
            message: "Blog not found"
        });
        return;
    }

    if(blog[0]?.author !== req.user?._id) {
        res.status(401).json({
            message: "You are not authorized to delete this blog"
        });
        return;
    }

    await sql`DELETE FROM comments WHERE blogid = ${id}`;
    await sql`DELETE FROM savedblogs WHERE blogid = ${id}`;
    await sql`DELETE FROM blogs WHERE id = ${id}`;


    return res.status(200).json({
        message: "Blog deleted successfully"
    });
});