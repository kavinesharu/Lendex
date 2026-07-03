import express, { Request, Response } from 'express';
import cors from 'cors';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';

// Load environment variables
dotenv.config();

import authRoutes from './routes/auth.routes';
import pageRoutes from './routes/page.routes';
import blogRoutes from './routes/blog.routes';
import menuRoutes from './routes/menu.routes';
import { uploadMedia, getMedia, deleteMedia } from './controllers/media.controller';
import { authenticateJWT, requireAdmin } from './middleware/auth.middleware';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files
const uploadsPath = path.join(__dirname, '../../uploads');
app.use('/uploads', express.static(uploadsPath));

// Configure multer for /api/upload
const storage = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    cb(null, uploadsPath);
  },
  filename: (req: any, file: any, cb: any) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // limit to 10MB
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/pages', pageRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/menu', menuRoutes);

// Media routes
app.post('/api/upload', authenticateJWT, requireAdmin, upload.single('file'), uploadMedia);
app.get('/api/media', authenticateJWT, requireAdmin, getMedia);
app.delete('/api/media/:id', authenticateJWT, requireAdmin, deleteMedia);

// Contact Submission routes
app.post('/api/contact', async (req: Request, res: Response) => {
  try {
    const name = req.body.name as string | undefined;
    const email = req.body.email as string | undefined;
    const phone = req.body.phone as string | undefined;
    const message = req.body.message as string | undefined;

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }
    const submission = await prisma.contactSubmission.create({
      data: { name, email, phone, message },
    });
    return res.status(201).json(submission);
  } catch (error: any) {
    console.error('Contact submission error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

app.get('/api/contact', authenticateJWT, requireAdmin, async (req: Request, res: Response) => {
  try {
    const submissions = await prisma.contactSubmission.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return res.json(submissions);
  } catch (error: any) {
    console.error('Error fetching submissions:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

app.delete('/api/contact/:id', authenticateJWT, requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.contactSubmission.delete({ where: { id } });
    return res.json({ message: 'Submission deleted' });
  } catch (error: any) {
    console.error('Error deleting submission:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// Simple Healthcheck
app.get('/', (req: Request, res: Response) => {
  res.json({ status: 'healthy', project: 'Lendex USA CMS Backend API' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
