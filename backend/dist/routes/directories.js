"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const store_1 = require("../store");
const router = (0, express_1.Router)();
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const node = store_1.fileStore.getNode(id);
        if (!node) {
            return res.status(404).json({ error: 'Directory not found' });
        }
        if (node.type !== 'folder') {
            return res.status(400).json({ error: 'Node is not a directory' });
        }
        const children = store_1.fileStore.getChildren(id);
        const pathFromRoot = store_1.fileStore.getPathFromRoot(id);
        res.json({
            directory: node,
            children,
            path: pathFromRoot
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.post('/', (req, res) => {
    try {
        const { name, parentId } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Directory name is required' });
        }
        const folder = store_1.fileStore.createFolder(name, parentId || null);
        res.status(201).json(folder);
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
        store_1.fileStore.deleteNode(id);
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
