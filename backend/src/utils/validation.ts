import validator from 'validator';

export const validateEmail = (email: string): boolean => {
  return validator.isEmail(email);
};

export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/(?=.*\d)/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/(?=.*[@$!%*?&])/.test(password)) {
    errors.push('Password must contain at least one special character (@$!%*?&)');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const sanitizeString = (str: string): string => {
  return validator.escape(str.trim());
};

export const validateDealData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.title || data.title.trim().length === 0) {
    errors.push('Deal title is required');
  } else if (data.title.length > 100) {
    errors.push('Deal title cannot exceed 100 characters');
  }
  
  if (!data.description || data.description.trim().length === 0) {
    errors.push('Deal description is required');
  } else if (data.description.length > 1000) {
    errors.push('Deal description cannot exceed 1000 characters');
  }
  
  if (!data.partnerName || data.partnerName.trim().length === 0) {
    errors.push('Partner name is required');
  } else if (data.partnerName.length > 100) {
    errors.push('Partner name cannot exceed 100 characters');
  }
  
  const validCategories = ['cloud', 'marketing', 'analytics', 'productivity', 'development', 'other'];
  if (!validCategories.includes(data.category)) {
    errors.push('Invalid category');
  }
  
  const validDiscountTypes = ['percentage', 'fixed', 'free-tier', 'credits'];
  if (!validDiscountTypes.includes(data.discountType)) {
    errors.push('Invalid discount type');
  }
  
  if (typeof data.discountValue !== 'number' || data.discountValue < 0) {
    errors.push('Discount value must be a positive number');
  }
  
  if (data.originalPrice && (typeof data.originalPrice !== 'number' || data.originalPrice < 0)) {
    errors.push('Original price must be a positive number');
  }
  
  if (data.discountedPrice && (typeof data.discountedPrice !== 'number' || data.discountedPrice < 0)) {
    errors.push('Discounted price must be a positive number');
  }
  
  if (data.eligibilityRequirements && !Array.isArray(data.eligibilityRequirements)) {
    errors.push('Eligibility requirements must be an array');
  }
  
  if (data.startDate && !validator.isISO8601(data.startDate)) {
    errors.push('Start date must be a valid date');
  }
  
  if (data.endDate && !validator.isISO8601(data.endDate)) {
    errors.push('End date must be a valid date');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};