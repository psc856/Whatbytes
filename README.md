# Healthcare Management System

A comprehensive healthcare management system with role-based authentication built with React frontend and Django backend.

## System Overview

This system supports three types of users with distinct roles and capabilities:

### 👨‍💼 Manager
- **Purpose**: Manages the healthcare system operations
- **Capabilities**: 
  - View all patients and doctors
  - Assign patients to doctors
  - Manage patient-doctor mappings
  - View all appointments and medical records
  - Dashboard with system-wide statistics

### 👤 Patient  
- **Purpose**: Access personal healthcare information
- **Capabilities**:
  - View assigned doctors
  - See appointment history
  - Access medical records
  - View personal dashboard with health summary

### 👨‍⚕️ Doctor
- **Purpose**: Manage patient care and medical records
- **Capabilities**:
  - View assigned patients
  - Manage appointments
  - Create and update medical records
  - Dashboard with patient statistics

## Tech Stack

### Backend (Django)
- **Framework**: Django 5.2.6 with Django REST Framework
- **Authentication**: JWT tokens with role-based access control
- **Database**: PostgreSQL with proper environment variable configuration
- **API**: RESTful API with role-based data filtering

### Frontend (React)
- **Framework**: React 19.1.1 with modern hooks
- **Styling**: Tailwind CSS v3.4.17 for responsive design
- **Routing**: React Router DOM v7.9.1
- **State Management**: Context API for authentication state

## Database Models

### UserProfile
- Links to Django User model
- Stores role (Manager/Patient/Doctor)
- Additional contact information

### Patient
- Extended patient information
- Medical history and allergies
- Emergency contacts
- One-to-one relationship with User

### Doctor  
- Professional information
- Specialization and license details
- Consultation fees and schedule
- One-to-one relationship with User

### PatientDoctorMapping
- Links patients to their assigned doctors
- Tracks assignment history and reasons
- Managed by Manager role

### Appointment
- Scheduling system for patient-doctor meetings
- Status tracking (scheduled, completed, cancelled, no_show)
- Duration and reason tracking

### MedicalRecord
- Patient medical history
- Diagnosis and treatment plans
- Medication prescriptions
- Created by doctors

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register new user with role
- `POST /api/auth/login/` - Login with role-based response  
- `POST /api/auth/token/refresh/` - Refresh JWT token
- `GET /api/auth/profile/` - Get current user profile

### Dashboard
- `GET /api/dashboard/stats/` - Role-based dashboard statistics

### Patients
- `GET /api/patients/` - List patients (filtered by role)
- `POST /api/patients/` - Create patient profile
- `GET /api/patients/{id}/` - Get patient details
- `PUT /api/patients/{id}/` - Update patient
- `DELETE /api/patients/{id}/` - Delete patient

### Doctors
- `GET /api/doctors/` - List doctors (filtered by role)
- `POST /api/doctors/` - Create doctor profile  
- `GET /api/doctors/{id}/` - Get doctor details
- `PUT /api/doctors/{id}/` - Update doctor
- `DELETE /api/doctors/{id}/` - Delete doctor

### Patient-Doctor Mappings
- `GET /api/mappings/` - List assignments (filtered by role)
- `POST /api/mappings/` - Create assignment (Manager only)
- `GET /api/mappings/{id}/` - Get assignment details
- `PUT /api/mappings/{id}/` - Update assignment
- `DELETE /api/mappings/{id}/` - Remove assignment

### Appointments
- `GET /api/appointments/` - List appointments (filtered by role)
- `POST /api/appointments/` - Create appointment
- `GET /api/appointments/{id}/` - Get appointment details  
- `PUT /api/appointments/{id}/` - Update appointment
- `DELETE /api/appointments/{id}/` - Cancel appointment

### Medical Records
- `GET /api/medical-records/` - List records (filtered by role)
- `POST /api/medical-records/` - Create record (Doctor only)
- `GET /api/medical-records/{id}/` - Get record details
- `PUT /api/medical-records/{id}/` - Update record
- `DELETE /api/medical-records/{id}/` - Delete record

## Role-Based Access Control

### Manager Access
- **Patients**: View all, create, update, delete
- **Doctors**: View all, create, update, delete  
- **Mappings**: Full CRUD access
- **Appointments**: View all, full management
- **Records**: View all records

### Patient Access
- **Patients**: View own profile only
- **Doctors**: View assigned doctors only
- **Mappings**: View own assignments only
- **Appointments**: View own appointments only
- **Records**: View own medical records only

### Doctor Access  
- **Patients**: View assigned patients only
- **Doctors**: View own profile only
- **Mappings**: View own patient assignments
- **Appointments**: View and manage own appointments
- **Records**: Create and manage records for assigned patients

## Features Implemented

### ✅ Authentication System
- JWT-based authentication with role assignment
- Role selection during registration
- Secure login with user role validation

### ✅ Role-Based Dashboards
- **Manager Dashboard**: System overview, patient assignment, mapping management
- **Patient Dashboard**: Personal health summary, assigned doctors, appointment history
- **Doctor Dashboard**: Patient management, appointment scheduling, medical records

### ✅ Database Integration
- PostgreSQL database with proper relationships
- Environment variable configuration for security
- Comprehensive data models for healthcare management

### ✅ API Security
- Role-based data filtering
- JWT token authentication on all endpoints  
- Proper error handling and validation

### ✅ Modern UI/UX
- Responsive design with Tailwind CSS
- Dark mode support
- Interactive dashboards with statistics
- Clean, professional healthcare interface

## Getting Started

### Backend Setup
1. Navigate to `Backend/healthcare_backend/`
2. Install dependencies: `pip install -r requirements.txt`
3. Configure PostgreSQL database in `.env` file
4. Run migrations: `python manage.py migrate`
5. Create superuser: `python manage.py createsuperuser`
6. Start server: `python manage.py runserver`

### Frontend Setup  
1. Navigate to `Frontend/healthcare_frontend/`
2. Install dependencies: `npm install`
3. Start development server: `npm start`
4. Access application at `http://localhost:3000`

## Usage Examples

### Manager Workflow
1. Register/Login as Manager
2. View system overview on dashboard
3. Create patient and doctor profiles
4. Assign patients to appropriate doctors
5. Monitor appointments and medical records

### Patient Workflow
1. Register/Login as Patient  
2. Complete patient profile information
3. View assigned doctors and contact information
4. Check appointment schedule and medical history
5. Access personal health dashboard

### Doctor Workflow
1. Register/Login as Doctor
2. Complete doctor profile with specialization
3. View assigned patients list
4. Manage appointment schedule
5. Create medical records for patient visits
6. Update appointment statuses

## System Benefits

- **Centralized Management**: Single system for all healthcare operations
- **Role-Based Security**: Appropriate access control for different user types
- **Real-Time Data**: Live updates across all dashboards
- **PostgreSQL Integration**: Reliable data storage with relationships
- **Modern Interface**: Intuitive design for healthcare professionals
- **API-First Design**: Clear API structure for easy integration
- **Scalable Architecture**: Built to handle growing healthcare needs

This system demonstrates a complete healthcare management solution with proper role separation, database integration, and modern web technologies.