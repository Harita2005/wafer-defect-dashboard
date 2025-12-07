const express = require('express');
const router = express.Router();
const Defect = require('../models/Defect');

// PATCH update defect
router.patch('/:id', async (req, res) => {
  try {
    const defect = await Defect.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!defect) return res.status(404).json({ error: 'Defect not found' });
    res.json(defect);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
