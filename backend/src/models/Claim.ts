import mongoose, { Document, Schema } from 'mongoose';
import { IDeal } from './Deal';
import { IUser } from './User';

export interface IClaim extends Document {
  user: IUser['_id'];
  deal: IDeal['_id'];
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  claimedAt: Date;
  approvedAt?: Date;
  rejectedAt?: Date;
  rejectionReason?: string;
  verificationRequired: boolean;
  verificationStatus: 'pending' | 'verified' | 'failed';
  verificationAttempts: number;
  expiresAt?: Date;
}

// Add model statics typing
export interface ClaimModel extends mongoose.Model<IClaim> {
  canClaim(userId: string, dealId: string): Promise<boolean>;
}

const claimSchema = new Schema<IClaim>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  deal: {
    type: Schema.Types.ObjectId,
    ref: 'Deal',
    required: [true, 'Deal is required']
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'approved', 'rejected', 'expired'],
      message: 'Please select a valid claim status'
    },
    default: 'pending'
  },
  claimedAt: {
    type: Date,
    default: Date.now
  },
  approvedAt: {
    type: Date
  },
  rejectedAt: {
    type: Date
  },
  rejectionReason: {
    type: String,
    maxlength: [500, 'Rejection reason cannot exceed 500 characters']
  },
  verificationRequired: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    type: String,
    enum: {
      values: ['pending', 'verified', 'failed'],
      message: 'Please select a valid verification status'
    },
    default: 'pending'
  },
  verificationAttempts: {
    type: Number,
    default: 0,
    min: [0, 'Verification attempts cannot be negative']
  },
  expiresAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound indexes for performance
claimSchema.index({ user: 1, deal: 1 }, { unique: true });
claimSchema.index({ status: 1, user: 1 });
claimSchema.index({ verificationStatus: 1, verificationRequired: 1 });

// Static method to check if user can claim a deal
claimSchema.statics.canClaim = async function(userId: string, dealId: string): Promise<boolean> {
  // Check if user already claimed this deal
  const existingClaim = await this.findOne({ user: userId, deal: dealId });
  if (existingClaim) {
    return false;
  }

  // Check if deal has reached claim limit
  const deal = await mongoose.model('Deal').findById(dealId);
  if (deal && deal.claimLimit && deal.currentClaims >= deal.claimLimit) {
    return false;
  }

  return true;
};

export default mongoose.model<IClaim, ClaimModel>('Claim', claimSchema);