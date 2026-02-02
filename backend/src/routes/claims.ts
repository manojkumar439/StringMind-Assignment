import express from 'express';
import Deal from '../models/Deal';
import Claim from '../models/Claim';
import { authenticateToken, requireVerification } from '../middleware/auth';

const router = express.Router();

// Claim a deal
router.post('/', authenticateToken, async (req: import('../middleware/auth').AuthenticatedRequest, res, next) => {
  try {
    const { dealId, verificationRequired } = req.body;
    const userId = req.user!._id;

    // Validate input
    if (!dealId) {
      return res.status(400).json({ error: 'Deal ID is required' });
    }

    // Check if user can claim this deal
    const canClaim = await Claim.canClaim(userId.toString(), dealId);
    if (!canClaim) {
      return res.status(400).json({ error: 'Cannot claim this deal. Either already claimed or deal limit reached' });
    }

    // Get deal details
    const deal = await Deal.findById(dealId);
    if (!deal) {
      return res.status(404).json({ error: 'Deal not found' });
    }

    // Check if deal is active
    const now = new Date();
    if (!deal.isActive || deal.startDate > now || deal.endDate < now) {
      return res.status(400).json({ error: 'Deal is not currently available' });
    }

    // Check verification requirements
    if (deal.verificationRequired && !req.user!.isVerified) {
      return res.status(403).json({ 
        error: 'Account verification required',
        message: 'Please verify your account to claim this deal'
      });
    }

    // Create claim
    const claim = new Claim({
      user: userId,
      deal: dealId,
      verificationRequired: deal.verificationRequired,
      verificationStatus: deal.verificationRequired ? 'pending' : 'verified',
      expiresAt: deal.endDate
    });

    await claim.save();

    // Update deal's current claims count
    await Deal.findByIdAndUpdate(dealId, { $inc: { currentClaims: 1 } });

    res.status(201).json({
      message: 'Deal claimed successfully',
      claim: {
        id: claim._id,
        status: claim.status,
        claimedAt: claim.claimedAt,
        verificationRequired: claim.verificationRequired,
        verificationStatus: claim.verificationStatus,
        expiresAt: claim.expiresAt
      }
    });
  } catch (error) {
    console.error('Claim deal error:', error);
    return next(error);
  }
});

// Get user's claims
router.get('/user/:userId', authenticateToken, async (req: import('../middleware/auth').AuthenticatedRequest, res, next) => {
  try {
    const { userId } = req.params;
    
    const claims = await Claim.find({ user: userId })
      .populate('deal', 'title partnerName category discountType discountValue originalPrice discountedPrice')
      .sort({ claimedAt: -1 });

    res.json({ claims });
  } catch (error) {
    console.error('Get claims error:', error);
    return next(error);
  }
});

// Get single claim by ID
router.get('/:id', authenticateToken, async (req: import('../middleware/auth').AuthenticatedRequest, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate('deal', 'title partnerName category discountType discountValue originalPrice discountedPrice')
      .populate('user', 'firstName lastName email');

    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    // Check if user owns this claim
    if (claim.user._id.toString() !== req.user!._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ claim });
  } catch (error) {
    console.error('Get claim error:', error);
    return next(error);
  }
});

// Update claim status (admin only)
router.put('/:id/status', authenticateToken, requireVerification, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    const validStatuses = ['pending', 'approved', 'rejected', 'expired'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const claim = await Claim.findById(id);
    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    // Update claim
    claim.status = status;
    
    if (status === 'approved') {
      claim.approvedAt = new Date();
    } else if (status === 'rejected') {
      claim.rejectedAt = new Date();
      claim.rejectionReason = rejectionReason;
    }

    await claim.save();

    res.json({
      message: 'Claim status updated successfully',
      claim: {
        id: claim._id,
        status: claim.status,
        approvedAt: claim.approvedAt,
        rejectedAt: claim.rejectedAt,
        rejectionReason: claim.rejectionReason
      }
    });
  } catch (error) {
    console.error('Update claim status error:', error);
    return next(error);
  }
});

// Update verification status (admin only)
router.put('/:id/verification', authenticateToken, requireVerification, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { verificationStatus } = req.body;

    const validStatuses = ['pending', 'verified', 'failed'];
    if (!validStatuses.includes(verificationStatus)) {
      return res.status(400).json({ error: 'Invalid verification status' });
    }

    const claim = await Claim.findById(id);
    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    // Update verification status
    claim.verificationStatus = verificationStatus;
    claim.verificationAttempts += 1;

    // If verified, auto-approve the claim
    if (verificationStatus === 'verified') {
      claim.status = 'approved';
      claim.approvedAt = new Date();
    }

    await claim.save();

    res.json({
      message: 'Verification status updated successfully',
      claim: {
        id: claim._id,
        verificationStatus: claim.verificationStatus,
        verificationAttempts: claim.verificationAttempts,
        status: claim.status,
        approvedAt: claim.approvedAt
      }
    });
  } catch (error) {
    console.error('Update verification status error:', error);
    return next(error);
  }
});

export default router;