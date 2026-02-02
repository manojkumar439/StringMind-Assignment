import express from 'express';
import Deal from '../models/Deal';
import Claim from '../models/Claim';
import { authenticateToken, requireVerification } from '../middleware/auth';
import { validateDealData, sanitizeString } from '../utils/validation';

const router = express.Router();

// Get all deals (public route)
router.get('/', async (req, res, next) => {
  try {
    const { category, isLocked, search, page = 1, limit = 10 } = req.query;
    
    const query: any = { isActive: true };
    
    // Filter by category
    if (category) {
      query.category = category;
    }
    
    // Filter by locked status
    if (isLocked !== undefined) {
      query.isLocked = isLocked === 'true';
    }
    
    // Search in title and description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { partnerName: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Check if deals are active based on dates
    const now = new Date();
    query.$and = [
      { startDate: { $lte: now } },
      { endDate: { $gte: now } }
    ];
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const deals = await Deal.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Deal.countDocuments(query);
    
    res.json({
      deals,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalDeals: total,
        hasNextPage: skip + Number(limit) < total,
        hasPrevPage: Number(page) > 1
      }
    });
  } catch (error) {
    console.error('Get deals error:', error);
    return next(error);
  }
});

// Get single deal by ID
router.get('/:id', async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    
    if (!deal) {
      return res.status(404).json({ error: 'Deal not found' });
    }
    
    // Check if deal is active
    const now = new Date();
    if (!deal.isActive || deal.startDate > now || deal.endDate < now) {
      return res.status(400).json({ error: 'Deal is not currently available' });
    }
    
    res.json({ deal });
  } catch (error) {
    console.error('Get deal error:', error);
    return next(error);
  }
});

// Get deals for authenticated user (includes claim status)
router.get('/user/:userId', authenticateToken, async (req, res, next) => {
  try {
    const { userId } = req.params;
    
    // Get all active deals
    const now = new Date();
    const deals = await Deal.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now }
    }).sort({ createdAt: -1 });
    
    // Get user's claims
    const claims = await Claim.find({ user: userId })
      .populate('deal', 'title partnerName category')
      .sort({ claimedAt: -1 });
    
    // Map claims by deal ID for quick lookup
    const claimsByDeal = new Map();
    claims.forEach(claim => {
      claimsByDeal.set(claim.deal._id.toString(), claim);
    });
    
    // Add claim status to each deal
    const dealsWithClaims = deals.map(deal => {
      const claim = claimsByDeal.get(deal._id.toString());
      return {
        ...deal.toObject(),
        claimStatus: claim ? {
          id: claim._id,
          status: claim.status,
          claimedAt: claim.claimedAt,
          verificationRequired: claim.verificationRequired,
          verificationStatus: claim.verificationStatus
        } : null
      };
    });
    
    res.json({
      deals: dealsWithClaims,
      claims
    });
  } catch (error) {
    console.error('Get user deals error:', error);
    return next(error);
  }
});

// Create a new deal (admin only)
router.post('/', authenticateToken, requireVerification, async (req, res, next) => {
  try {
    const dealData = req.body;
    
    // Validate deal data
    const validation = validateDealData(dealData);
    if (!validation.isValid) {
      return res.status(400).json({ error: 'Invalid deal data', errors: validation.errors });
    }
    
    // Sanitize inputs
    const sanitizedData = {
      ...dealData,
      title: sanitizeString(dealData.title),
      description: sanitizeString(dealData.description),
      partnerName: sanitizeString(dealData.partnerName)
    };
    
    const deal = new Deal(sanitizedData);
    await deal.save();
    
    res.status(201).json({
      message: 'Deal created successfully',
      deal
    });
  } catch (error) {
    console.error('Create deal error:', error);
    return next(error);
  }
});

// Update a deal (admin only)
router.put('/:id', authenticateToken, requireVerification, async (req, res, next) => {
  try {
    const dealId = req.params.id;
    const updateData = req.body;
    
    // Validate deal data
    const validation = validateDealData(updateData);
    if (!validation.isValid) {
      return res.status(400).json({ error: 'Invalid deal data', errors: validation.errors });
    }
    
    // Sanitize inputs
    const sanitizedData = {
      ...updateData,
      title: sanitizeString(updateData.title),
      description: sanitizeString(updateData.description),
      partnerName: sanitizeString(updateData.partnerName)
    };
    
    const deal = await Deal.findByIdAndUpdate(
      dealId,
      sanitizedData,
      { new: true, runValidators: true }
    );
    
    if (!deal) {
      return res.status(404).json({ error: 'Deal not found' });
    }
    
    res.json({
      message: 'Deal updated successfully',
      deal
    });
  } catch (error) {
    console.error('Update deal error:', error);
    return next(error);
  }
});

// Delete a deal (admin only)
router.delete('/:id', authenticateToken, requireVerification, async (req, res, next) => {
  try {
    const deal = await Deal.findByIdAndDelete(req.params.id);
    
    if (!deal) {
      return res.status(404).json({ error: 'Deal not found' });
    }
    
    res.json({ message: 'Deal deleted successfully' });
  } catch (error) {
    console.error('Delete deal error:', error);
    return next(error);
  }
});

export default router;