import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as path from 'path';
import * as fs from 'fs';

const prisma = new PrismaClient();

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '../../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Get all uploaded media
export async function getMedia(req: Request, res: Response) {
  try {
    const media = await prisma.media.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return res.json(media);
  } catch (error: any) {
    console.error('Error fetching media:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// Upload file
export async function uploadMedia(req: Request, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const host = (req.get('host') as string) || 'localhost:5000';
    const protocol = req.protocol;
    const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    const media = await prisma.media.create({
      data: {
        filename: req.file.filename,
        url: fileUrl,
        type: req.file.mimetype,
      },
    });

    return res.status(201).json(media);
  } catch (error: any) {
    console.error('Error in media upload:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// Delete media
export async function deleteMedia(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const media = await prisma.media.findUnique({ where: { id } });
    if (!media) {
      return res.status(404).json({ message: 'Media record not found' });
    }

    // Try deleting file from disk
    const filePath = path.join(uploadsDir, media.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await prisma.media.delete({ where: { id } });
    return res.json({ message: 'Media deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting media:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}
