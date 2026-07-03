import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 1. Get page by slug with sorted sections
export async function getPageBySlug(req: Request, res: Response) {
  try {
    const slug = req.params.slug as string;

    // Normalizing slug (e.g., standard '/' routes map to 'home')
    const normalizedSlug = slug === '' || slug === '/' ? 'home' : slug;

    const page = await prisma.page.findUnique({
      where: { slug: normalizedSlug },
      include: {
        sections: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
      },
    });

    if (!page) {
      return res.status(404).json({ message: `Page not found: ${normalizedSlug}` });
    }

    return res.json(page);
  } catch (error: any) {
    console.error('Error fetching page:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 2. List all pages
export async function listPages(req: Request, res: Response) {
  try {
    const pages = await prisma.page.findMany({
      include: {
        _count: {
          select: { sections: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(pages);
  } catch (error: any) {
    console.error('Error listing pages:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 3. Create a page
export async function createPage(req: Request, res: Response) {
  try {
    const title = req.body.title as string | undefined;
    const slug = req.body.slug as string | undefined;
    const metaTitle = req.body.metaTitle as string | undefined;
    const metaDescription = req.body.metaDescription as string | undefined;
    const status = req.body.status as string | undefined;

    if (!title || !slug) {
      return res.status(400).json({ message: 'Title and slug are required' });
    }

    const normalizedSlug = slug.trim().toLowerCase().replace(/^\//, '');

    const existingPage = await prisma.page.findUnique({
      where: { slug: normalizedSlug },
    });

    if (existingPage) {
      return res.status(400).json({ message: 'A page with this slug already exists' });
    }

    const page = await prisma.page.create({
      data: {
        title,
        slug: normalizedSlug,
        metaTitle,
        metaDescription,
        status: status || 'DRAFT',
      },
    });

    return res.status(201).json(page);
  } catch (error: any) {
    console.error('Error creating page:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 4. Update a page
export async function updatePage(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const title = req.body.title as string | undefined;
    const slug = req.body.slug as string | undefined;
    const metaTitle = req.body.metaTitle as string | undefined;
    const metaDescription = req.body.metaDescription as string | undefined;
    const status = req.body.status as string | undefined;

    const pageExists = await prisma.page.findUnique({ where: { id } });
    if (!pageExists) {
      return res.status(404).json({ message: 'Page not found' });
    }

    let normalizedSlug = pageExists.slug;
    if (slug) {
      normalizedSlug = slug.trim().toLowerCase().replace(/^\//, '');
      const existingPage = await prisma.page.findUnique({ where: { slug: normalizedSlug } });
      if (existingPage && existingPage.id !== id) {
        return res.status(400).json({ message: 'A page with this slug already exists' });
      }
    }

    const page = await prisma.page.update({
      where: { id },
      data: {
        title: title !== undefined ? title : pageExists.title,
        slug: normalizedSlug,
        metaTitle: metaTitle !== undefined ? metaTitle : pageExists.metaTitle,
        metaDescription: metaDescription !== undefined ? metaDescription : pageExists.metaDescription,
        status: status !== undefined ? status : pageExists.status,
      },
    });

    return res.json(page);
  } catch (error: any) {
    console.error('Error updating page:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 5. Delete a page
export async function deletePage(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const pageExists = await prisma.page.findUnique({ where: { id } });
    if (!pageExists) {
      return res.status(404).json({ message: 'Page not found' });
    }

    await prisma.page.delete({ where: { id } });
    return res.json({ message: 'Page deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting page:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 6. Add section to page
export async function addSection(req: Request, res: Response) {
  try {
    const pageId = req.params.id as string;
    const type = req.body.type as string | undefined;
    const title = req.body.title as string | undefined;
    const subtitle = req.body.subtitle as string | undefined;
    const content = req.body.content as string | undefined;
    const image = req.body.image as string | undefined;
    const buttonText = req.body.buttonText as string | undefined;
    const buttonUrl = req.body.buttonUrl as string | undefined;
    const settings = req.body.settings as any;
    const sortOrder = req.body.sortOrder as number | undefined;

    const pageExists = await prisma.page.findUnique({ where: { id: pageId } });
    if (!pageExists) {
      return res.status(404).json({ message: 'Page not found' });
    }

    // Determine default sortOrder if not provided
    let calculatedSortOrder = sortOrder;
    if (calculatedSortOrder === undefined) {
      const lastSection = await prisma.pageSection.findFirst({
        where: { pageId },
        orderBy: { sortOrder: 'desc' },
      });
      calculatedSortOrder = lastSection ? lastSection.sortOrder + 1 : 0;
    }

    const section = await prisma.pageSection.create({
      data: {
        pageId,
        type: type || 'text_block',
        title: title || '',
        subtitle: subtitle || '',
        content: content || '',
        image: image || '',
        buttonText: buttonText || '',
        buttonUrl: buttonUrl || '',
        settings: settings || {},
        sortOrder: calculatedSortOrder,
      },
    });

    return res.status(201).json(section);
  } catch (error: any) {
    console.error('Error adding section:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 7. Update section
export async function updateSection(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const type = req.body.type as string | undefined;
    const title = req.body.title as string | undefined;
    const subtitle = req.body.subtitle as string | undefined;
    const content = req.body.content as string | undefined;
    const image = req.body.image as string | undefined;
    const buttonText = req.body.buttonText as string | undefined;
    const buttonUrl = req.body.buttonUrl as string | undefined;
    const settings = req.body.settings as any;
    const sortOrder = req.body.sortOrder as number | undefined;

    const sectionExists = await prisma.pageSection.findUnique({ where: { id } });
    if (!sectionExists) {
      return res.status(404).json({ message: 'Section not found' });
    }

    const section = await prisma.pageSection.update({
      where: { id },
      data: {
        type: type !== undefined ? type : sectionExists.type,
        title: title !== undefined ? title : sectionExists.title,
        subtitle: subtitle !== undefined ? subtitle : sectionExists.subtitle,
        content: content !== undefined ? content : sectionExists.content,
        image: image !== undefined ? image : sectionExists.image,
        buttonText: buttonText !== undefined ? buttonText : sectionExists.buttonText,
        buttonUrl: buttonUrl !== undefined ? buttonUrl : sectionExists.buttonUrl,
        settings: settings !== undefined ? settings : (sectionExists.settings as any),
        sortOrder: sortOrder !== undefined ? sortOrder : sectionExists.sortOrder,
      },
    });

    return res.json(section);
  } catch (error: any) {
    console.error('Error updating section:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

// 8. Delete section
export async function deleteSection(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const sectionExists = await prisma.pageSection.findUnique({ where: { id } });
    if (!sectionExists) {
      return res.status(404).json({ message: 'Section not found' });
    }

    await prisma.pageSection.delete({ where: { id } });
    return res.json({ message: 'Section deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting section:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}
