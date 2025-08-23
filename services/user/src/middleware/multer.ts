import multer from "multer";

// using memory storage because we want to process the file in memory
const storage = multer.memoryStorage();
const uploadFile = multer({ storage }).single('file');

export default uploadFile;
