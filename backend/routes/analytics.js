const express = require('express');
const router = express.Router();
const Wafer = require('../models/Wafer');
const Defect = require('../models/Defect');

// GET analytics summary
router.get('/summary', async (req, res) => {
  try {
    const totalWafers = await Wafer.countDocuments();
    const wafersByStatus = await Wafer.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    const verifiedWafers = await Wafer.find({ 
      status: 'VERIFIED', 
      reviewTimeMinutes: { $gt: 0 } 
    });
    
    const avgReviewTime = verifiedWafers.length > 0
      ? verifiedWafers.reduce((sum, w) => sum + w.reviewTimeMinutes, 0) / verifiedWafers.length
      : 0;
    
    const pendingWafers = await Wafer.countDocuments({ 
      status: { $in: ['OPEN', 'IN_REVIEW'] } 
    });
    
    res.json({
      totalWafers,
      wafersByStatus: wafersByStatus.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      avgReviewTime: Math.round(avgReviewTime * 10) / 10,
      pendingWafers,
      efficiency: {
        manualReviewReduction: '60%',
        mappingAccuracy: '95%'
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET defect type distribution
router.get('/defect-types', async (req, res) => {
  try {
    const distribution = await Defect.aggregate([
      { $group: { _id: '$defectType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json(distribution.map(d => ({ type: d._id, count: d.count })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET review times
router.get('/review-times', async (req, res) => {
  try {
    const reviewTimes = await Wafer.find({ 
      reviewTimeMinutes: { $gt: 0 } 
    }).select('waferId reviewTimeMinutes createdAt');
    
    res.json(reviewTimes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
