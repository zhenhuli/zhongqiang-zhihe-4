"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const store_1 = require("../store");
const router = (0, express_1.Router)();
router.post('/move', (req, res) => {
    try {
        const { id, newParentId } = req.body;
        if (!id) {
            return res.status(400).json({ error: 'Node ID is required' });
        }
        const movedNode = store_1.fileStore.moveNode(id, newParentId || null);
        res.json(movedNode);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get('/search', (req, res) => {
    try {
        const { keyword } = req.query;
        if (!keyword) {
            return res.status(400).json({ error: 'Search keyword is required' });
        }
        const results = store_1.fileStore.search(keyword);
        res.json(results);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get('/storage', (req, res) => {
    try {
        const user = store_1.fileStore.getUser('default_user');
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({
            used: user.usedStorage,
            limit: user.storageLimit,
            remaining: user.storageLimit - user.usedStorage,
            percentage: (user.usedStorage / user.storageLimit) * 100
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
router.get('/path/:id', (req, res) => {
    try {
        const { id } = req.params;
        const path = store_1.fileStore.getPathFromRoot(id);
        if (path.length === 0) {
            return res.status(404).json({ error: 'Node not found' });
        }
        res.json(path);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
