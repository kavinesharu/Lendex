import { Router } from 'express';
import { getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menu.controller';
import { authenticateJWT, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

// Public fetch route
router.get('/', getMenuItems);

// Secure Admin routes
router.post('/', authenticateJWT, requireAdmin, createMenuItem);
router.put('/:id', authenticateJWT, requireAdmin, updateMenuItem);
router.delete('/:id', authenticateJWT, requireAdmin, deleteMenuItem);

export default router;
