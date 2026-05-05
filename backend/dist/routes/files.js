"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const store_1 = require("../store");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const router = (0, express_1.Router)();
const uploadDir = path.join(process.cwd(), 'temp_files');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer_1.default.diskStorage({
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
const upload = (0, multer_1.default)({ storage });
router.post('/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        const { parentId } = req.body;
        const { filename, originalname, size } = req.file;
        const user = store_1.fileStore.getUser('default_user');
        if (user && user.usedStorage + size > user.storageLimit) {
            fs.unlinkSync(path.join(uploadDir, filename));
            return res.status(400).json({ error: 'Storage limit exceeded' });
        }
        const fileNode = store_1.fileStore.createFile(originalname, size, parentId || null);
        if (user) {
            user.usedStorage += size;
        }
        res.status(201).json({
            file: fileNode,
            storagePath: path.join(uploadDir, filename)
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const node = store_1.fileStore.getNode(id);
        if (!node) {
            return res.status(404).json({ error: 'File not found' });
        }
        if (node.type !== 'file') {
            return res.status(400).json({ error: 'Node is not a file' });
        }
        res.json(node);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get('/:id/download', (req, res) => {
    try {
        const { id } = req.params;
        const node = store_1.fileStore.getNode(id);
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
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.put('/:id/rename', (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'New name is required' });
        }
        const updatedNode = store_1.fileStore.renameNode(id, name);
        res.json(updatedNode);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const node = store_1.fileStore.getNode(id);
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
            const user = store_1.fileStore.getUser('default_user');
            if (user) {
                user.usedStorage = Math.max(0, user.usedStorage - node.size);
            }
        }
        store_1.fileStore.deleteNode(id);
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
