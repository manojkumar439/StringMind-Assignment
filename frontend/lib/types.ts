// User types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  companySize: '1-10' | '11-50' | '51-200' | '200+';
  role: 'founder' | 'employee' | 'advisor';
  isVerified: boolean;
}

export interface AuthUser extends User {
  token: string;
}

// Deal types
export interface Deal {
  id: string;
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

export interface DealWithClaimStatus extends Deal {
  claimStatus: Claim | null;
}

// Claim types
export interface Claim {
  id: string;
  user: string;
  deal: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  claimedAt: Date;
  approvedAt?: Date;
  rejectedAt?: Date;
  rejectionReason?: string;
  verificationRequired: boolean;
  verificationStatus: 'pending' | 'verified' | 'failed';
  verificationAttempts: number;
  expiresAt?: Date;
  dealDetails?: Deal;
  userDetails?: User;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// Form types
export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  companyName: string;
  companySize: string;
  role: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface DealFormData {
  title: string;
  description: string;
  partnerName: string;
  partnerLogo?: string;
  category: string;
  discountType: string;
  discountValue: number;
  originalPrice?: number;
  discountedPrice?: number;
  isLocked: boolean;
  eligibilityRequirements: string[];
  verificationRequired: boolean;
  claimLimit?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

// Filter types
export interface DealFilters {
  category?: string;
  isLocked?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

// Animation types
export interface AnimationProps {
  className?: string;
  delay?: number;
  duration?: number;
  easing?: string;
}

// Component props types
export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export interface InputProps {
  label?: string;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export interface SelectProps {
  label?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}