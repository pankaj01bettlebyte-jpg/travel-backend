import express from 'express';
import { deleteSingleBlog, readAllBlogs, readSingleBlog, updateSingleBlog, writeBlog } from '../controllers/blogController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const blogrouter = express.Router();

blogrouter.get('/', readAllBlogs);
blogrouter.get('/:id', readSingleBlog);
blogrouter.post('/', protectAdmin, writeBlog);
blogrouter.put('/:id', protectAdmin, updateSingleBlog);
blogrouter.delete('/:id', protectAdmin, deleteSingleBlog);

export default blogrouter;
