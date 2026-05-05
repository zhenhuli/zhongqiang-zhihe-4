import { Router, Request, Response } from 'express';
import { fileStore } from '../store';

const router = Router();

router.post('/move', (req: Request, res: Response) => {
  try {
    const { id, newParentId } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Node ID is required' });
    }

    const movedNode = fileStore.moveNode(id, newParentId || null);
    res.json(movedNode);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/search', (req: Request, res: Response) => {
  try {
    const { keyword } = req.query;

    if (!keyword) {
      return res.status(400).json({ error: 'Search keyword is required' });
    }

    const results = fileStore.search(keyword as string);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/storage', (req: Request, res: Response) => {
  try {
    const user = fileStore.getUser('default_user');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      used: user.usedStorage,
      limit: user.storageLimit,
      remaining: user.storageLimit - user.usedStorage,
      percentage: (user.usedStorage / user.storageLimit) * 100
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/path/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const path = fileStore.getPathFromRoot(id);
    
    if (path.length === 0) {
      return res.status(404).json({ error: 'Node not found' });
    }

    res.json(path);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
