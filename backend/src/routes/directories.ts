import { Router, Request, Response } from 'express';
import { fileStore } from '../store';

const router = Router();

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const node = fileStore.getNode(id);
    
    if (!node) {
      return res.status(404).json({ error: 'Directory not found' });
    }

    if (node.type !== 'folder') {
      return res.status(400).json({ error: 'Node is not a directory' });
    }

    const children = fileStore.getChildren(id);
    const pathFromRoot = fileStore.getPathFromRoot(id);

    res.json({
      directory: node,
      children,
      path: pathFromRoot
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const { name, parentId } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Directory name is required' });
    }

    const folder = fileStore.createFolder(name, parentId || null);
    res.status(201).json(folder);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.put('/:id/rename', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'New name is required' });
    }

    const updatedNode = fileStore.renameNode(id, name);
    res.json(updatedNode);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    fileStore.deleteNode(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
