import mongoose, { Document, Schema } from 'mongoose';
import validator from 'validator';

export interface IDeal extends Document {
  title: string;
  description: string;
  partnerName: string;
  partnerLogo?: string;
  category: 'cloud' | 'marketing' | 'analytics' | 'productivity' | 'development' | 'other';
  discountType: 'percentage' | 'fixed' | 'free-tier' | 'credits';
  discountValue: number;
  originalPrice?: number;
  discountedPrice?: number;
  isLocked: boolean;
  eligibilityRequirements: string[];
  verificationRequired: boolean;
  claimLimit?: number;
  currentClaims: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const dealSchema = new Schema<IDeal>({
  title: {
    type: String,
    required: [true, 'Deal title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Deal description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  partnerName: {
    type: String,
    required: [true, 'Partner name is required'],
    trim: true,
    maxlength: [100, 'Partner name cannot exceed 100 characters']
  },
  partnerLogo: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || validator.isURL(v);
      },
      message: 'Please provide a valid URL for the partner logo'
    }
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['cloud', 'marketing', 'analytics', 'productivity', 'development', 'other'],
      message: 'Please select a valid category'
    }
  },
  discountType: {
    type: String,
    required: [true, 'Discount type is required'],
    enum: {
      values: ['percentage', 'fixed', 'free-tier', 'credits'],
      message: 'Please select a valid discount type'
    }
  },
  discountValue: {
    type: Number,
    required: [true, 'Discount value is required'],
    min: [0, 'Discount value must be positive']
  },
  originalPrice: {
    type: Number,
    min: [0, 'Original price must be positive']
  },
  discountedPrice: {
    type: Number,
    min: [0, 'Discounted price must be positive']
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  eligibilityRequirements: [{
    type: String,
    required: [true, 'Eligibility requirements are required']
  }],
  verificationRequired: {
    type: Boolean,
    default: false
  },
  claimLimit: {
    type: Number,
    min: [1, 'Claim limit must be at least 1'],
    validate: {
      validator: function(v: number) {
        return !v || v >= this.currentClaims;
      },
      message: 'Claim limit cannot be less than current claims'
    }
  },
  currentClaims: {
    type: Number,
    default: 0,
    min: [0, 'Current claims cannot be negative']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(v: Date) {
        return v > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for performance
dealSchema.index({ category: 1, isActive: 1 });
dealSchema.index({ isLocked: 1, isActive: 1 });
dealSchema.index({ startDate: 1, endDate: 1 });

export default mongoose.model<IDeal>('Deal', dealSchema);