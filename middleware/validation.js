const { body, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// User registration validation
const validateUserRegistration = [
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
  
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  body('userType')
    .isIn(['student', 'individual', 'organization'])
    .withMessage('User type must be student, individual, or organization'),
  
  body('phone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Please provide a valid phone number'),
  
  // Organization specific validations
  body('organizationName')
    .if(body('userType').equals('organization'))
    .notEmpty()
    .withMessage('Organization name is required for organization users'),
  
  body('organizationType')
    .if(body('userType').equals('organization'))
    .isIn(['ngo', 'educational', 'charity', 'other'])
    .withMessage('Organization type must be ngo, educational, charity, or other'),
  
  // Student specific validations
  body('studentId')
    .if(body('userType').equals('student'))
    .notEmpty()
    .withMessage('Student ID is required for student users'),
  
  body('institution')
    .if(body('userType').equals('student'))
    .notEmpty()
    .withMessage('Institution is required for student users'),
  
  handleValidationErrors
];

// User login validation
const validateUserLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Campaign creation validation
const validateCampaignCreation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Campaign title must be between 5 and 100 characters'),
  
  body('description')
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Campaign description must be between 20 and 2000 characters'),
  
  body('category')
    .isIn(['education', 'medical', 'business', 'charity', 'disaster_relief', 'other'])
    .withMessage('Invalid campaign category'),
  
  body('targetAmount')
    .isNumeric()
    .withMessage('Target amount must be a number')
    .isFloat({ min: 100 })
    .withMessage('Target amount must be at least 100'),
  
  body('currency')
    .optional()
    .isIn(['PKR', 'USD', 'EUR'])
    .withMessage('Currency must be PKR, USD, or EUR'),
  
  body('urgency')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Urgency must be low, medium, high, or critical'),
  
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((value) => {
      const endDate = new Date(value);
      const today = new Date();
      if (endDate <= today) {
        throw new Error('End date must be in the future');
      }
      return true;
    }),
  
  // Beneficiary validation
  body('beneficiary.name')
    .trim()
    .notEmpty()
    .withMessage('Beneficiary name is required'),
  
  body('beneficiary.relationship')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Relationship cannot exceed 100 characters'),
  
  body('beneficiary.age')
    .optional()
    .isInt({ min: 0, max: 150 })
    .withMessage('Age must be between 0 and 150'),
  
  // Story validation
  body('story.problem')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Problem description must be between 10 and 1000 characters'),
  
  body('story.solution')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Solution description must be between 10 and 1000 characters'),
  
  body('story.impact')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Impact description cannot exceed 500 characters'),
  
  handleValidationErrors
];

// Campaign update validation
const validateCampaignUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Campaign title must be between 5 and 100 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Campaign description must be between 20 and 2000 characters'),
  
  body('targetAmount')
    .optional()
    .isNumeric()
    .withMessage('Target amount must be a number')
    .isFloat({ min: 100 })
    .withMessage('Target amount must be at least 100'),
  
  body('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((value) => {
      const endDate = new Date(value);
      const today = new Date();
      if (endDate <= today) {
        throw new Error('End date must be in the future');
      }
      return true;
    }),
  
  handleValidationErrors
];

// Donation validation
const validateDonation = [
  body('amount')
    .isNumeric()
    .withMessage('Donation amount must be a number')
    .isFloat({ min: 1 })
    .withMessage('Donation amount must be at least 1'),
  
  body('campaign')
    .isMongoId()
    .withMessage('Invalid campaign ID'),
  
  body('paymentMethod')
    .isIn(['easypaisa', 'jazzcash', 'credit_card', 'bank_transfer'])
    .withMessage('Invalid payment method'),
  
  body('message')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Message cannot exceed 200 characters'),
  
  body('isAnonymous')
    .optional()
    .isBoolean()
    .withMessage('isAnonymous must be a boolean'),
  
  handleValidationErrors
];

// Admin verification validation
const validateAdminVerification = [
  body('action')
    .isIn(['approve', 'reject', 'request_info'])
    .withMessage('Action must be approve, reject, or request_info'),
  
  body('rejectionReason')
    .if(body('action').equals('reject'))
    .notEmpty()
    .withMessage('Rejection reason is required when rejecting a campaign'),
  
  body('additionalInfoRequested')
    .if(body('action').equals('request_info'))
    .notEmpty()
    .withMessage('Additional information request is required when requesting more info'),
  
  body('adminNotes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Admin notes cannot exceed 500 characters'),
  
  handleValidationErrors
];

// Profile update validation
const validateProfileUpdate = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
  
  body('phone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Please provide a valid phone number'),
  
  handleValidationErrors
];

// Password change validation
const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match');
      }
      return true;
    }),
  
  handleValidationErrors
];

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateCampaignCreation,
  validateCampaignUpdate,
  validateDonation,
  validateAdminVerification,
  validateProfileUpdate,
  validatePasswordChange,
  handleValidationErrors
};
