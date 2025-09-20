# Healthcare Management System

A comprehensive healthcare management platform built with React (Frontend) and Django (Backend) that manages patients, doctors, and healthcare operations with role-based access control.

## 🚀 Features

### Multi-Role Authentication System
- **Managers**: Complete system administration and patient-doctor assignment management
- **Doctors**: Patient management, appointment tracking, and medical records
- **Patients**: View assigned doctors, appointments, and medical history

### Core Functionality
- ✅ **Patient-Doctor Mapping**: Managers can assign patients to doctors with reasons and notes
- ✅ **Role-Based Dashboards**: Customized interfaces for each user type
- ✅ **Real-time Statistics**: Dynamic counters for assignments, appointments, and records
- ✅ **Dark/Light Mode**: System-wide theme toggle with persistence
- ✅ **Responsive Design**: Mobile-friendly interface using Tailwind CSS

### Database Architecture
- **Restructured Authentication**: Separate tables for managers, patients, and doctors
- **PostgreSQL Integration**: Robust database with proper relationships
- **Custom Authentication Backend**: Multi-table authentication system

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern UI framework
- **Tailwind CSS** - Utility-first CSS framework
- **Context API** - State management for auth and themes
- **Fetch API** - HTTP client for backend communication

### Backend
- **Django 5.2.6** - Python web framework
- **Django REST Framework** - API development
- **PostgreSQL** - Primary database
- **Custom Authentication** - Multi-table user management

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14+)
- Python (v3.8+)
- PostgreSQL
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd Backend/healthcare_backend
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv myenv
   
   # Windows
   myenv\Scripts\activate
   
   # macOS/Linux
   source myenv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   ```bash
   # Create .env file with:
   DB_NAME=your_database_name
   DB_USER=your_database_user
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_PORT=5432
   SECRET_KEY=your_secret_key
   ```

5. **Run migrations**
   ```bash
   python manage.py migrate
   ```

6. **Start the Django server**
   ```bash
   python manage.py runserver
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd Frontend/healthcare_frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the React development server**
   ```bash
   npm start
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

## 👥 User Accounts & Testing

### Demo Accounts

#### Manager Account
- **Username**: `psc856` (or create new manager via Django admin)
- **Role**: Complete system administration
- **Capabilities**: Create/delete patient-doctor mappings, view all statistics

#### Doctor Account
- **Username**: `psc8567`
- **Password**: `yourpassword`
- **Role**: Medical professional
- **Capabilities**: View assigned patients, manage appointments, create medical records

#### Patient Account
- **Username**: `patient123` (or register new patient)
- **Password**: `yourpassword`
- **Role**: Healthcare recipient
- **Capabilities**: View assigned doctors, track appointments, access medical history

### Testing the System

1. **Login as Manager**
   - Access full dashboard with system statistics
   - Navigate to "Assign" tab to create patient-doctor mappings
   - View all active mappings in "Mappings" tab

2. **Login as Doctor**
   - View assigned patients count in dashboard statistics
   - Click "Patients" tab to see detailed patient assignments
   - Track appointments and medical records

3. **Login as Patient**
   - View assigned doctors in dashboard
   - Check appointment schedule
   - Access medical history

## 🏗️ System Architecture

### Database Structure
```
auth_user (Managers)
├── id, username, email, password
└── UserProfile (role: 'manager')

healthcare_patient (Patients)
├── id, username, email, password
├── first_name, last_name, phone_number
└── date_of_birth, address

healthcare_doctor (Doctors)
├── id, username, email, password
├── first_name, last_name, specialization
└── license_number, contact_number, office_address

healthcare_patientdoctormapping (Assignments)
├── patient_id (FK to healthcare_patient)
├── doctor_id (FK to healthcare_doctor)
├── assigned_by_id (FK to auth_user, nullable)
├── assigned_at, reason_for_assignment
└── is_active, notes
```

### API Endpoints
```
Authentication:
POST   /api/auth/login/          - Multi-table login
GET    /api/auth/profile/        - User profile data

Core Resources:
GET    /api/patients/            - Patient management
GET    /api/doctors/             - Doctor management
GET    /api/mappings/            - Patient-doctor assignments
POST   /api/mappings/            - Create new assignment
DELETE /api/mappings/{id}/       - Remove assignment

Dashboard:
GET    /api/dashboard/stats/     - System statistics
GET    /api/appointments/        - Appointment management
GET    /api/medical-records/     - Medical records
```

## 🔧 Development Features

### Custom Authentication System
- **MultiTableAuthBackend**: Handles authentication across three separate tables
- **Role-based Permissions**: Each role has specific API access
- **Token Management**: Custom token system for patients and doctors

### Frontend State Management
- **AuthContext**: User authentication and session management
- **ThemeContext**: Dark/light mode with localStorage persistence
- **Real-time Updates**: Dynamic statistics and data refresh

### UI/UX Enhancements
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Loading States**: Smooth loading indicators for better UX
- **Error Handling**: Comprehensive error messages and fallbacks
- **Accessibility**: ARIA labels and keyboard navigation support

## 🚧 Current Status

### ✅ Completed Features
- Multi-role authentication system with separate user tables
- Patient-doctor mapping with full CRUD operations
- Role-based dashboards with dynamic statistics
- Dark/light mode theme system
- Responsive design for all screen sizes
- PostgreSQL integration with proper relationships

### 🔄 Recent Updates
- Fixed authentication 401 errors by updating REST framework settings
- Implemented dynamic dashboard statistics calculation
- Resolved duplicate logout button issue
- Enhanced patient-doctor assignment filtering
- Added comprehensive error handling and logging

## 📝 API Documentation

### Authentication Flow
1. User submits credentials via `/api/auth/login/`
2. System checks all three user tables (managers, patients, doctors)
3. Returns user data with role and authentication tokens
4. Frontend stores user data and tokens in localStorage
5. Subsequent API calls include authentication headers

### Patient-Doctor Assignment Flow
1. Manager creates assignment via `/api/mappings/` POST
2. System validates patient and doctor IDs
3. Assignment stored with timestamp and reason
4. Doctor/patient dashboards automatically show new assignments
5. Real-time statistics update across all dashboards

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation for troubleshooting guides

---

**Healthcare Management System v1.0** - Built with ❤️ using React and Django
