import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 1. Get all blogs
export async function getBlogs(req: Request, res: Response) {
  try {
    const status = req.query.status as string | undefined;

    const whereClause: any = {};
    if (status && status !== 'all') {
      whereClause.status = status;
    } else if (!status) {
      // By default, public endpoint returns only published blogs
      whereClause.status = 'PUBLISHED';
    }

    const blogs = await prisma.blog.findMany({
      where: whereClause,
      orderBy: { publishedAt: 'desc' },
    });

    return res.json(blogs);
  } catch (error: any) {
    console.error('Error fetching blogs:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 2. Get blog by slug
export async function getBlogBySlug(req: Request, res: Response) {
  try {
    const slug = req.params.slug as string;

    const blog = await prisma.blog.findUnique({
      where: { slug },
    });

    if (!blog) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    return res.json(blog);
  } catch (error: any) {
    console.error('Error fetching blog details:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 3. Create blog post
export async function createBlog(req: Request, res: Response) {
  try {
    const title = req.body.title as string | undefined;
    const slug = req.body.slug as string | undefined;
    const excerpt = req.body.excerpt as string | undefined;
    const content = req.body.content as string | undefined;
    const featuredImage = req.body.featuredImage as string | undefined;
    const status = req.body.status as string | undefined;

    if (!title || !slug || !content) {
      return res.status(400).json({ message: 'Title, slug, and content are required' });
    }

    const normalizedSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');

    const existingBlog = await prisma.blog.findUnique({
      where: { slug: normalizedSlug },
    });

    if (existingBlog) {
      return res.status(400).json({ message: 'A blog post with this slug already exists' });
    }

    const blog = await prisma.blog.create({
      data: {
        title,
        slug: normalizedSlug,
        excerpt,
        content,
        featuredImage,
        status: status || 'DRAFT',
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
      },
    });

    return res.status(201).json(blog);
  } catch (error: any) {
    console.error('Error creating blog:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 4. Update blog post
export async function updateBlog(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const title = req.body.title as string | undefined;
    const slug = req.body.slug as string | undefined;
    const excerpt = req.body.excerpt as string | undefined;
    const content = req.body.content as string | undefined;
    const featuredImage = req.body.featuredImage as string | undefined;
    const status = req.body.status as string | undefined;

    const blogExists = await prisma.blog.findUnique({ where: { id } });
    if (!blogExists) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    let normalizedSlug = blogExists.slug;
    if (slug) {
      normalizedSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
      const existingBlog = await prisma.blog.findUnique({ where: { slug: normalizedSlug } });
      if (existingBlog && existingBlog.id !== id) {
        return res.status(400).json({ message: 'A blog post with this slug already exists' });
      }
    }

    let publishedAt = blogExists.publishedAt;
    if (status === 'PUBLISHED' && blogExists.status !== 'PUBLISHED') {
      publishedAt = new Date();
    } else if (status === 'DRAFT') {
      publishedAt = null;
    }

    const blog = await prisma.blog.update({
      where: { id },
      data: {
        title: title !== undefined ? title : blogExists.title,
        slug: normalizedSlug,
        excerpt: excerpt !== undefined ? excerpt : blogExists.excerpt,
        content: content !== undefined ? content : blogExists.content,
        featuredImage: featuredImage !== undefined ? featuredImage : blogExists.featuredImage,
        status: status !== undefined ? status : blogExists.status,
        publishedAt,
      },
    });

    return res.json(blog);
  } catch (error: any) {
    console.error('Error updating blog:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 5. Delete blog post
export async function deleteBlog(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const blogExists = await prisma.blog.findUnique({ where: { id } });
    if (!blogExists) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    await prisma.blog.delete({ where: { id } });
    return res.json({ message: 'Blog post deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting blog:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}
