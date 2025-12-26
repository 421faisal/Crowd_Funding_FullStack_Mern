# Crowd Funding Platform Backend

A comprehensive backend system for a crowd funding platform with role-based access control, admin verification, and payment gateway integration.

## Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Student, Individual, Organization)
- Secure password hashing with bcrypt
- Email verification support
- Password reset functionality

### User Management
- Multi-role user system
- Profile management
- Dashboard for each user type
- Account activation/deactivation

### Campaign Management
- Campaign creation with rich details
- Admin verification workflow
- Campaign updates and progress tracking
- Search and filtering capabilities
- Featured campaigns support

### Donation System
- Secure donation processing
- Multiple payment methods (Easypaisa, JazzCash, Credit Card)
- Transaction tracking
- Refund support (admin only)
- Anonymous donations

### Admin Features
- Campaign verification and approval
- User management
- System statistics and analytics
- Revenue tracking
- Bulk operations

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **helmet** - Security headers
- **express-rate-limit** - Rate limiting

## Installation

1. Clone the repository
```bash
git clone <repository-url>
cd CrowdFundingBackend
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crowdfunding
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRE=30d

# Email configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Payment Gateway Configuration
EASYPAISA_API_KEY=your_easypaisa_api_key
JAZZCASH_API_KEY=your_jazzcash_api_key
```

5. Start MongoDB server

6. Run the application
```bash
# Development
npm run dev

# Production
npm start
```

## API Documentation

### Authentication Routes

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "userType": "individual",
  "phone": "+1234567890"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Campaign Routes

#### Get All Campaigns
```http
GET /api/campaigns?page=1&limit=12&category=education&search=fundraiser
```

#### Get Single Campaign
```http
GET /api/campaigns/:id
```

#### Create Campaign
```http
POST /api/campaigns
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Education Fund",
  "description": "Help me fund my education",
  "category": "education",
  "targetAmount": 50000,
  "endDate": "2024-12-31T23:59:59Z",
  "beneficiary": {
    "name": "John Doe",
    "relationship": "Self"
  },
  "story": {
    "problem": "Need funds for tuition",
    "solution": "Your support will help me complete my studies",
    "impact": "I will be able to graduate and contribute to society"
  }
}
```

### Donation Routes

#### Create Donation
```http
POST /api/donations
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1000,
  "campaign": "campaign_id",
  "paymentMethod": "easypaisa",
  "message": "Good luck with your studies!",
  "isAnonymous": false
}
```

#### Process Payment
```http
POST /api/donations/:id/process-payment
Authorization: Bearer <token>
Content-Type: application/json

{
  "paymentDetails": {
    // Payment gateway specific details
  }
}
```

### Admin Routes

#### Get Admin Dashboard
```http
GET /api/admin/dashboard
Authorization: Bearer <admin_token>
```

#### Verify Campaign
```http
POST /api/admin/campaigns/:id/verify
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "action": "approve",
  "adminNotes": "Campaign verified successfully"
}
```

## Database Schema

### User Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String,
  password: String,
  role: String, // admin, student, individual, organization
  userType: String, // student, individual, organization
  phone: String,
  profileImage: String,
  isVerified: Boolean,
  isActive: Boolean,
  // Organization specific
  organizationName: String,
  organizationType: String,
  // Student specific
  studentId: String,
  institution: String,
  // Address
  address: Object
}
```

### Campaign Model
```javascript
{
  title: String,
  description: String,
  category: String,
  targetAmount: Number,
  currentAmount: Number,
  status: String, // pending, approved, rejected, completed
  urgency: String, // low, medium, high, critical
  endDate: Date,
  images: [String],
  beneficiary: Object,
  story: Object,
  creator: ObjectId,
  verification: Object,
  donations: [ObjectId],
  updates: [Array],
  tags: [String],
  featured: Boolean,
  isActive: Boolean
}
```

### Donation Model
```javascript
{
  amount: Number,
  currency: String,
  donor: ObjectId,
  campaign: ObjectId,
  paymentMethod: String,
  paymentStatus: String,
  transactionId: String,
  status: String,
  isAnonymous: Boolean,
  message: String,
  processingFee: Number,
  netAmount: Number
}
```

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Rate limiting on sensitive endpoints
- Input validation and sanitization
- CORS configuration
- Security headers with Helmet
- Role-based access control

## Payment Gateway Integration

The system is designed to integrate with:
- **Easypaisa** - Popular mobile wallet in Pakistan
- **JazzCash** - Another major mobile payment service
- **Credit Cards** - Traditional payment processing

### Payment Flow
1. User initiates donation
2. System generates transaction ID
3. User redirected to payment gateway
4. Payment processing
5. Gateway callback updates donation status
6. Campaign amount updated

## Admin Verification Process

1. User creates campaign (status: pending)
2. Admin reviews campaign details
3. Admin can:
   - Approve campaign
   - Reject campaign with reason
   - Request additional information
   - Schedule Google Meet for verification
4. Campaign becomes public after approval

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| PORT | Server port | No |
| MONGODB_URI | MongoDB connection string | Yes |
| JWT_SECRET | JWT signing secret | Yes |
| JWT_EXPIRE | Token expiration time | No |
| EMAIL_HOST | SMTP server host | No |
| EMAIL_PORT | SMTP server port | No |
| EMAIL_USER | Email username | No |
| EMAIL_PASS | Email password | No |
| EASYPAISA_API_KEY | Easypaisa API key | No |
| JAZZCASH_API_KEY | JazzCash API key | No |

## Development

### Running Tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

### Database Seeding
```bash
npm run seed
```

## Production Deployment

1. Set production environment variables
2. Configure MongoDB with proper security
3. Set up reverse proxy (nginx)
4. Configure SSL certificate
5. Set up monitoring and logging
6. Configure backup strategy

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team.

## Changelog

### v1.0.0
- Initial release
- Complete authentication system
- Campaign management
- Donation processing
- Admin verification system
- Payment gateway integration
