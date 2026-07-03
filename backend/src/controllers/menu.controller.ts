import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 1. Get all menu items sorted by sortOrder
export async function getMenuItems(req: Request, res: Response) {
  try {
    const status = req.query.status as string | undefined;

    const whereClause: any = {};
    if (status && status !== 'all') {
      whereClause.status = status;
    } else if (!status) {
      // Guest users only get PUBLISHED menu items
      whereClause.status = 'PUBLISHED';
    }

    const menuItems = await prisma.menuItem.findMany({
      where: whereClause,
      orderBy: { sortOrder: 'asc' },
    });

    return res.json(menuItems);
  } catch (error: any) {
    console.error('Error fetching menu items:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 2. Create menu item (Admin Only)
export async function createMenuItem(req: Request, res: Response) {
  try {
    const label = req.body.label as string | undefined;
    const url = req.body.url as string | undefined;
    const sortOrder = req.body.sortOrder as number | undefined;
    const status = req.body.status as string | undefined;

    if (!label || !url) {
      return res.status(400).json({ message: 'Label and URL are required' });
    }

    let calculatedSortOrder = sortOrder;
    if (calculatedSortOrder === undefined) {
      const lastItem = await prisma.menuItem.findFirst({
        orderBy: { sortOrder: 'desc' },
      });
      calculatedSortOrder = lastItem ? lastItem.sortOrder + 1 : 0;
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        label,
        url,
        sortOrder: calculatedSortOrder,
        status: status || 'PUBLISHED',
      },
    });

    return res.status(201).json(menuItem);
  } catch (error: any) {
    console.error('Error creating menu item:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 3. Update menu item (Admin Only)
export async function updateMenuItem(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const label = req.body.label as string | undefined;
    const url = req.body.url as string | undefined;
    const sortOrder = req.body.sortOrder as number | undefined;
    const status = req.body.status as string | undefined;

    const itemExists = await prisma.menuItem.findUnique({ where: { id } });
    if (!itemExists) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    const updated = await prisma.menuItem.update({
      where: { id },
      data: {
        label: label !== undefined ? label : itemExists.label,
        url: url !== undefined ? url : itemExists.url,
        sortOrder: sortOrder !== undefined ? sortOrder : itemExists.sortOrder,
        status: status !== undefined ? status : itemExists.status,
      },
    });

    return res.json(updated);
  } catch (error: any) {
    console.error('Error updating menu item:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 4. Delete menu item (Admin Only)
export async function deleteMenuItem(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const itemExists = await prisma.menuItem.findUnique({ where: { id } });
    if (!itemExists) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    await prisma.menuItem.delete({ where: { id } });
    return res.json({ message: 'Menu item deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting menu item:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}
