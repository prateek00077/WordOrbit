import express from 'express';
import dotenv from 'dotenv';
import connectDB from './utils/db.js';
import router from './routes/user.js';
import { v2 as cloudinary } from 'cloudinary';


dotenv.config();

cloudinary.config({ 
  cloud_name: process.env.CLOUD_NAME as string, 
  api_key: process.env.CLOUD_API_KEY as string,
  api_secret: process.env.CLOUD_API_SECRET as string
});

const app = express();
connectDB();
const port = process.env.PORT as string;

app.use(express.json());

app.use('/api/v1', router);

app.listen(port, ()=>{
    console.log(`Server is running on ${port}`);
})
