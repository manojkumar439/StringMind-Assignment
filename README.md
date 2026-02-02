# Startup SaaS Deals Platform

A premium Next.js application for startups to discover and claim exclusive SaaS deals and benefits.

## 🚀 Features

### Backend (Node.js/Express/MongoDB)
- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Database Models**: MongoDB models for Users, Deals, and Claims with Mongoose
- **API Routes**: RESTful API endpoints with proper middleware and validation
- **Security**: Input validation, rate limiting, and secure password handling
- **Business Logic**: Deal management, claim processing, and verification workflows

### Frontend (Next.js/TypeScript/Tailwind CSS)
- **3D Hero Section**: Interactive Three.js animations with floating shapes
- **Premium Design**: High-quality SaaS landing page with gradient backgrounds
- **Animations**: Smooth Framer Motion transitions and micro-interactions
- **Responsive**: Mobile-first design with Tailwind CSS
- **TypeScript**: Full type safety across the application

### Key Pages & Components
- **Landing Page**: 3D hero section with deal highlights and CTA sections
- **Deals Listing**: Filterable grid with search, categories, and pagination
- **Deal Details**: Comprehensive deal information with claim functionality
- **User Dashboard**: Claim status tracking and management
- **Authentication**: Login and registration with form validation
- **UI Components**: Reusable components with consistent styling

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **zod** - Input validation

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling framework
- **Framer Motion** - Animations
- **Three.js** - 3D graphics
- **Lucide React** - Icons
- **React Query** - Data fetching
- **Radix UI** - Accessible components

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env  # Configure your environment variables
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 🏗️ Project Structure

```
Assignment/
├── backend/                    # Node.js API server
│   ├── src/
│   │   ├── config/            # Database configuration
│   │   ├── models/            # Mongoose models
│   │   ├── middleware/        # Authentication middleware
│   │   ├── routes/            # API endpoints
│   │   ├── utils/             # Validation utilities
│   │   └── server.ts          # Server entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/                   # Next.js application
│   ├── app/                   # App Router pages
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Landing page
│   │   ├── auth/              # Authentication pages
│   │   ├── dashboard/         # User dashboard
│   │   └── deals/             # Deals pages
│   ├── components/            # Reusable components
│   │   └── ui/                # UI component library
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utilities and API clients
│   ├── styles/                # Global styles
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/startup-deals
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRES_IN=7d
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🎨 Design Features

### 3D Hero Section
- Floating geometric shapes with smooth animations
- Interactive hover effects and color transitions
- Responsive design that works on all devices

### Premium SaaS Layout
- Clean, professional color scheme
- Gradient backgrounds and modern typography
- Card-based layouts with subtle shadows
- Consistent spacing and alignment

### Animations & Interactions
- Smooth page transitions with Framer Motion
- Micro-interactions on buttons and cards
- Loading states and skeleton screens
- Scroll-triggered animations

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Deals
- `GET /api/deals` - Get all deals with filters
- `GET /api/deals/:id` - Get deal by ID
- `GET /api/deals/user/:userId` - Get user's deals

### Claims
- `POST /api/claims` - Create a new claim
- `GET /api/claims/user/:userId` - Get user's claims
- `PUT /api/claims/:id/status` - Update claim status
- `PUT /api/claims/:id/verification` - Update verification status

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or local MongoDB
2. Configure environment variables
3. Deploy to platforms like Heroku, AWS, or DigitalOcean

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to Vercel, Netlify, or any static hosting
3. Configure environment variables for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with Next.js and TypeScript for type safety
- Styled with Tailwind CSS for rapid development
- Animated with Framer Motion for smooth interactions
- 3D graphics powered by Three.js
- Icons from Lucide React
- Database powered by MongoDB and Mongoose

## 📞 Support

For support, email support@startupdeals.com or create an issue on GitHub.

---

**Made with ❤️ for the startup community**