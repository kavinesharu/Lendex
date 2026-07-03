import { Router } from 'express';
import {
  getPageBySlug,
  listPages,
  createPage,
  updatePage,
  deletePage,
  addSection,
  updateSection,
  deleteSection,
} from '../controllers/page.controller';
import { authenticateJWT, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// Guest Routes
router.get('/:slug', getPageBySlug);

// Admin Pages Routes
router.get('/', authenticateJWT, requireAdmin, listPages);
router.post('/', authenticateJWT, requireAdmin, createPage);
router.put('/:id', authenticateJWT, requireAdmin, updatePage);
router.delete('/:id', authenticateJWT, requireAdmin, deletePage);

// Admin Sections Routes
router.post('/:id/sections', authenticateJWT, requireAdmin, addSection);
router.put('/sections/:id', authenticateJWT, requireAdmin, updateSection);
router.delete('/sections/:id', authenticateJWT, requireAdmin, deleteSection);

export default router;
