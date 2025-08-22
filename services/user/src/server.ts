import express from 'express';
import dotenv from 'dotenv';
import connectDB from './utils/db.js';
import router from './routes/user.js';

dotenv.config();

const app = express();
connectDB();
const port = process.env.PORT;

app.use(express.json());

app.use('/api/v1', router);

app.listen(port, ()=>{
    console.log(`Server is running on ${port}`);
})
