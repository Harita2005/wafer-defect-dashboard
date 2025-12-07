const express = require('express');
const router = express.Router();
const Wafer = require('../models/Wafer');
const Defect = require('../models/Defect');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');

const upload = multer({ dest: 'uploads/' });

// Auto-assign logic based on HIGH severity count
const autoAssignEngineer = async (waferId) => {
  const highDefects = await Defect.countDocuments({ waferId, severity: 'HIGH' });
  return highDefects > 10 ? 'senior_engineer' : 'junior_engineer';
};

// GET all wafers with filters
router.get('/', async (req, res) => {
  try {
    const { status, lotId, startDate, endDate } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (lotId) filter.lotId = lotId;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    
    const wafers = await Wafer.find(filter).sort({ createdAt: -1 });
    res.json(wafers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single wafer
router.get('/:waferId', async (req, res) => {
  try {
    const wafer = await Wafer.findOne({ waferId: req.params.waferId });
    if (!wafer) return res.status(404).json({ error: 'Wafer not found' });
    res.json(wafer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST upload wafers and defects
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const fileExt = req.file.originalname.split('.').pop().toLowerCase();
    
    if (fileExt === 'json') {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      
      for (const item of data) {
        const wafer = new Wafer({
          waferId: item.waferId,
          lotId: item.lotId,
          device: item.device,
          stage: item.stage,
          status: 'OPEN'
        });
        
        // Auto-assign based on defects
        if (item.defects && item.defects.length > 0) {
          await Defect.insertMany(item.defects.map(d => ({ ...d, waferId: item.waferId })));
          wafer.assignedTo = await autoAssignEngineer(item.waferId);
        }
        
        await wafer.save();
      }
    } else if (fileExt === 'csv') {
      const wafers = [];
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (row) => wafers.push(row))
        .on('end', async () => {
          for (const item of wafers) {
            const wafer = new Wafer({
              waferId: item.waferId,
              lotId: item.lotId,
              device: item.device,
              stage: item.stage,
              status: 'OPEN'
            });
            await wafer.save();
          }
        });
    }
    
    fs.unlinkSync(filePath);
    res.json({ message: 'Upload successful' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update wafer status
router.patch('/:waferId/status', async (req, res) => {
  try {
    const { status, assignedTo, notes } = req.body;
    const wafer = await Wafer.findOne({ waferId: req.params.waferId });
    
    if (!wafer) return res.status(404).json({ error: 'Wafer not found' });
    
    if (status) wafer.status = status;
    if (assignedTo !== undefined) wafer.assignedTo = assignedTo;
    if (notes !== undefined) wafer.notes = notes;
    
    await wafer.save();
    res.json(wafer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST add comment to wafer
router.post('/:waferId/comments', async (req, res) => {
  try {
    const { text, author } = req.body;
    const wafer = await Wafer.findOne({ waferId: req.params.waferId });
    
    if (!wafer) return res.status(404).json({ error: 'Wafer not found' });
    
    wafer.comments.push({ text, author: author || 'Anonymous' });
    await wafer.save();
    res.json(wafer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET defects for a wafer
router.get('/:waferId/defects', async (req, res) => {
  try {
    const { severity, defectType } = req.query;
    const filter = { waferId: req.params.waferId };
    
    if (severity) filter.severity = severity;
    if (defectType) filter.defectType = defectType;
    
    const defects = await Defect.find(filter);
    res.json(defects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET export wafer data
router.get('/:waferId/export', async (req, res) => {
  try {
    const wafer = await Wafer.findOne({ waferId: req.params.waferId });
    if (!wafer) return res.status(404).json({ error: 'Wafer not found' });
    
    const defects = await Defect.find({ waferId: req.params.waferId });
    
    const exportData = {
      wafer: wafer.toObject(),
      defects,
      exportDate: new Date().toISOString()
    };
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${req.params.waferId}_export.json"`);
    res.json(exportData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
