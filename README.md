# NewEdge CRM-IMS

A modern Customer Relationship Management & Inventory Management System with role-based access control, project-based inventory allocation, and real-time notifications.

## 🚀 Features

### Core Modules
- **CRM Module**: Customer management, lead tracking, project management with milestones
- **IMS Module**: Asset/stock management, low-stock alerts, asset request-approval workflow
- **Integration**: Project-based inventory allocation with automatic approval workflow

### User Roles
- **Admin**: System administration, user management, full access
- **Sales Executive**: Customer and lead management, opportunity tracking
- **Project Manager**: Project creation, milestone management, asset requests
- **Inventory Manager**: Stock management, asset request approvals/rejections

### Key Workflows
1. **Asset Request Workflow**: Project Manager requests assets → Inventory Manager approves/rejects → Auto-allocation on approval
2. **Lead to Project Conversion**: Sales Executive converts opportunities into projects
3. **Real-time Notifications**: Toast notifications for approvals, rejections, and system updates

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **Prisma** ORM with PostgreSQL
- **JWT** authentication with role-based authorization
- **RESTful APIs** with comprehensive CRUD operations

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for modern, responsive styling
- **React Router** for client-side routing
- **Zustand** for state management
- **Axios** for API communication

### Database
- **PostgreSQL** with Prisma migrations
- **Seeded admin user** for immediate access

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL (or Docker for containerized setup)

### 1. Clone and Setup
```bash
git clone <repository-url>
cd NewEdge-CRM-IMS
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Start PostgreSQL (using Docker)
docker compose up -d db

# Set up environment variables
cp .env.example .env  # Edit DATABASE_URL if needed

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed admin user
npm run prisma:seed

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000
- **Admin Login**: 
  - Email: `admin@new-edge-crm-ims.com`
  - Password: `admin123`

## 📱 User Interface

### Modern Design Features
- **Dark/Light Mode**: Toggle between themes with system preference detection
- **Responsive Layout**: Mobile-first design that works on all devices
- **Role-based Navigation**: Dynamic sidebar based on user permissions
- **Toast Notifications**: Real-time feedback for user actions
- **Loading States**: Skeleton loaders and progress indicators
- **Modern Components**: Cards, badges, buttons with consistent styling

### Dashboard Features
- **Role-specific Welcome**: Personalized dashboard based on user role
- **Real-time Metrics**: Live data from all modules
- **Low-stock Alerts**: Visual indicators for inventory issues
- **Quick Actions**: Role-appropriate shortcuts and actions
- **Data Visualization**: Charts and statistics for key metrics

## 🔧 API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/users` - Create users (Admin only)

### CRM Endpoints
- `GET /crm/customers` - List customers
- `POST /crm/customers` - Create customer
- `PUT /crm/customers/:id` - Update customer
- `DELETE /crm/customers/:id` - Delete customer
- `GET /crm/leads` - List leads
- `POST /crm/leads` - Create lead
- `GET /crm/projects` - List projects
- `POST /crm/projects` - Create project

### IMS Endpoints
- `GET /ims/assets` - List assets
- `POST /ims/assets` - Create asset (Inventory Manager)
- `POST /ims/projects/:id/asset-requests` - Request assets (Project Manager)
- `GET /ims/asset-requests` - List requests (Inventory Manager)
- `POST /ims/asset-requests/:id/approve` - Approve request
- `POST /ims/asset-requests/:id/reject` - Reject request

## 🎯 User Workflows

### 1. Admin Workflow
1. Login with admin credentials
2. Create users and assign roles
3. Monitor system-wide metrics
4. Manage system settings

### 2. Sales Executive Workflow
1. Manage customer relationships
2. Track and convert leads
3. Create opportunities
4. Convert opportunities to projects

### 3. Project Manager Workflow
1. Create and manage projects
2. Set project milestones
3. Request assets for projects
4. Monitor project progress

### 4. Inventory Manager Workflow
1. Manage asset inventory
2. Review asset requests
3. Approve or reject requests
4. Monitor stock levels and alerts

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Authorization**: Granular permissions per user role
- **Protected Routes**: Frontend route protection based on authentication
- **API Security**: Backend middleware for request validation
- **Input Validation**: Comprehensive data validation using Zod

## 📊 Database Schema

### Core Entities
- **Users**: Authentication and role management
- **Customers**: Customer relationship data
- **Leads**: Sales pipeline management
- **Projects**: Project management with milestones
- **Assets**: Inventory management
- **AssetRequests**: Request workflow management
- **Allocations**: Project-asset relationships

### Relationships
- Users can manage multiple projects
- Projects can have multiple milestones
- Asset requests link projects to assets
- Allocations track approved asset assignments

## 🚀 Deployment

### Production Setup
1. Set up PostgreSQL database
2. Configure environment variables
3. Run database migrations
4. Build and deploy frontend
5. Deploy backend API

### Environment Variables
```env
# Backend
DATABASE_URL="postgresql://user:password@localhost:5432/newedge_crm_ims"
JWT_SECRET="your-secure-jwt-secret"
PORT=4000

# Frontend
VITE_API_URL="http://localhost:4000"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

---

**Built with ❤️ using modern web technologies**





