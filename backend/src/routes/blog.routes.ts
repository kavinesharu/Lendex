import { Router } from 'express';
import {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
} from '../controllers/blog.controller';
import { authenticateJWT, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// Guest Routes
router.get('/', getBlogs);
router.get('/:slug', getBlogBySlug);

// Admin Routes
router.post('/', authenticateJWT, requireAdmin, createBlog);
router.put('/:id', authenticateJWT, requireAdmin, updateBlog);
router.delete('/:id', authenticateJWT, requireAdmin, deleteBlog);

export default router;
