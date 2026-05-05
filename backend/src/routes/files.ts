import { Router, Request, Response } from 'express';
import multer from 'multer';
import { fileStore } from '../store';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();

const uploadDir = path.join(process.cwd(), 'temp_files');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    const uniqueFilename = `${name}_${timestamp}${ext}`;
    cb(null, uniqueFilename);
  }
});

const upload = multer({ storage });

router.post('/upload', upload.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { parentId } = req.body;
    const { filename, originalname, size } = req.file;

    const user = fileStore.getUser('default_user');
    if (user && user.usedStorage + size > user.storageLimit) {
      fs.unlinkSync(path.join(uploadDir, filename));
      return res.status(400).json({ error: 'Storage limit exceeded' });
    }

    const fileNode = fileStore.createFile(originalname, size, parentId || null);
    
    if (user) {
      user.usedStorage += size;
    }

    res.status(201).json({
      file: fileNode,
      storagePath: path.join(uploadDir, filename)
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const node = fileStore.getNode(id);
    
    if (!node) {
      return res.status(404).json({ error: 'File not found' });
    }

    if (node.type !== 'file') {
      return res.status(400).json({ error: 'Node is not a file' });
    }

    res.json(node);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

router.get('/:id/download', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const node = fileStore.getNode(id);
    
    if (!node) {
      return res.status(404).json({ error: 'File not found' });
    }

    if (node.type !== 'file') {
      return res.status(400).json({ error: 'Node is not a file' });
    }

    const files = fs.readdirSync(uploadDir);
    const filePattern = new RegExp(`^${path.basename(node.name, path.extname(node.name))}_\\d+\\${path.extname(node.name)}$`);
    const matchingFile = files.find(f => filePattern.test(f));

    if (!matchingFile) {
      return res.status(404).json({ error: 'File content not found' });
    }

    const filePath = path.join(uploadDir, matchingFile);
    res.download(filePath, node.name);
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
    const node = fileStore.getNode(id);
    
    if (!node) {
      return res.status(404).json({ error: 'File not found' });
    }

    if (node.type === 'file') {
      const files = fs.readdirSync(uploadDir);
      const filePattern = new RegExp(`^${path.basename(node.name, path.extname(node.name))}_\\d+\\${path.extname(node.name)}$`);
      const matchingFile = files.find(f => filePattern.test(f));

      if (matchingFile) {
        const filePath = path.join(uploadDir, matchingFile);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      const user = fileStore.getUser('default_user');
      if (user) {
        user.usedStorage = Math.max(0, user.usedStorage - node.size);
      }
    }

    fileStore.deleteNode(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
