# API Usage Demonstration

This document provides clear examples of how to use each API endpoint with sample requests and responses for the Healthcare Management System.

## Authentication Examples

### 1. User Registration

**Endpoint**: `POST /api/auth/register/`

**Manager Registration Request**:
```json
{
  "username": "admin_john",
  "email": "john.admin@hospital.com",
  "first_name": "John",
  "last_name": "Smith",
  "password": "securepass123",
  "password_confirm": "securepass123",
  "role": "manager",
  "phone_number": "+1-555-0101",
  "address": "123 Hospital Lane, Medical City, MC 12345"
}
```

**Response**:
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 1,
    "username": "admin_john",
    "email": "john.admin@hospital.com",
    "first_name": "John",
    "last_name": "Smith",
    "role": "manager"
  }
}
```

**Patient Registration Request**:
```json
{
  "username": "patient_mary",
  "email": "mary.doe@email.com",
  "first_name": "Mary",
  "last_name": "Doe",
  "password": "patientpass123",
  "password_confirm": "patientpass123",
  "role": "patient",
  "phone_number": "+1-555-0102",
  "address": "456 Oak Street, Hometown, HT 67890"
}
```

**Doctor Registration Request**:
```json
{
  "username": "dr_wilson",
  "email": "dr.wilson@hospital.com",
  "first_name": "James",
  "last_name": "Wilson",
  "password": "doctorpass123",
  "password_confirm": "doctorpass123",
  "role": "doctor",
  "phone_number": "+1-555-0103",
  "address": "789 Medical Plaza, Doctor City, DC 54321"
}
```

### 2. User Login

**Endpoint**: `POST /api/auth/login/`

**Request**:
```json
{
  "username": "admin_john",
  "password": "securepass123"
}
```

**Response**:
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 1,
    "username": "admin_john",
    "email": "john.admin@hospital.com",
    "first_name": "John",
    "last_name": "Smith",
    "role": "manager"
  }
}
```

## Dashboard Statistics Examples

### 3. Dashboard Stats (Role-Based)

**Endpoint**: `GET /api/dashboard/stats/`
**Headers**: `Authorization: Bearer <access_token>`

**Manager Response**:
```json
{
  "total_patients": 25,
  "total_doctors": 8,
  "total_appointments": 150,
  "active_mappings": 45,
  "recent_appointments": [
    {
      "id": 1,
      "patient_name": "Mary Doe",
      "doctor_name": "Dr. James Wilson - Cardiology",
      "appointment_date": "2024-01-15T10:00:00Z",
      "status": "scheduled"
    }
  ]
}
```

**Patient Response**:
```json
{
  "assigned_doctors": 2,
  "upcoming_appointments": 1,
  "completed_appointments": 5,
  "recent_appointments": [
    {
      "id": 1,
      "doctor_name": "Dr. James Wilson - Cardiology",
      "appointment_date": "2024-01-15T10:00:00Z",
      "reason": "Regular checkup",
      "status": "scheduled"
    }
  ]
}
```

**Doctor Response**:
```json
{
  "assigned_patients": 12,
  "upcoming_appointments": 8,
  "completed_appointments": 35,
  "recent_appointments": [
    {
      "id": 1,
      "patient_name": "Mary Doe",
      "appointment_date": "2024-01-15T10:00:00Z",
      "reason": "Regular checkup",
      "status": "scheduled"
    }
  ]
}
```

## Patient Management Examples

### 4. Create Patient Profile

**Endpoint**: `POST /api/patients/`
**Headers**: `Authorization: Bearer <access_token>`

**Request**:
```json
{
  "first_name": "Mary",
  "last_name": "Doe",
  "date_of_birth": "1985-06-15",
  "gender": "F",
  "contact_number": "+1-555-0102",
  "address": "456 Oak Street, Hometown, HT 67890",
  "emergency_contact": "John Doe (Husband)",
  "emergency_phone": "+1-555-0199",
  "medical_history": "Hypertension, managed with medication",
  "current_medications": "Lisinopril 10mg daily",
  "allergies": "Penicillin"
}
```

**Response**:
```json
{
  "id": 1,
  "user": 2,
  "username": "patient_mary",
  "email": "mary.doe@email.com",
  "first_name": "Mary",
  "last_name": "Doe",
  "date_of_birth": "1985-06-15",
  "gender": "F",
  "contact_number": "+1-555-0102",
  "address": "456 Oak Street, Hometown, HT 67890",
  "emergency_contact": "John Doe (Husband)",
  "emergency_phone": "+1-555-0199",
  "medical_history": "Hypertension, managed with medication",
  "current_medications": "Lisinopril 10mg daily",
  "allergies": "Penicillin",
  "created_at": "2024-01-10T14:30:00Z",
  "updated_at": "2024-01-10T14:30:00Z"
}
```

### 5. List Patients (Manager View)

**Endpoint**: `GET /api/patients/`
**Headers**: `Authorization: Bearer <manager_access_token>`

**Response**:
```json
[
  {
    "id": 1,
    "username": "patient_mary",
    "email": "mary.doe@email.com",
    "first_name": "Mary",
    "last_name": "Doe",
    "date_of_birth": "1985-06-15",
    "gender": "F",
    "contact_number": "+1-555-0102",
    "created_at": "2024-01-10T14:30:00Z"
  },
  {
    "id": 2,
    "username": "patient_bob",
    "email": "bob.smith@email.com",
    "first_name": "Bob",
    "last_name": "Smith",
    "date_of_birth": "1978-03-22",
    "gender": "M",
    "contact_number": "+1-555-0104",
    "created_at": "2024-01-11T09:15:00Z"
  }
]
```

## Doctor Management Examples

### 6. Create Doctor Profile

**Endpoint**: `POST /api/doctors/`
**Headers**: `Authorization: Bearer <access_token>`

**Request**:
```json
{
  "first_name": "James",
  "last_name": "Wilson",
  "specialization": "Cardiology",
  "license_number": "MD-CARD-2024-001",
  "contact_number": "+1-555-0103",
  "office_address": "789 Medical Plaza, Suite 301, Doctor City, DC 54321",
  "years_of_experience": 15,
  "education": "MD from Harvard Medical School, Residency at Mayo Clinic",
  "certifications": "Board Certified in Cardiology, Fellow of American College of Cardiology",
  "consultation_fee": "250.00",
  "availability_schedule": {
    "monday": ["09:00-12:00", "14:00-17:00"],
    "tuesday": ["09:00-12:00", "14:00-17:00"],
    "wednesday": ["09:00-12:00"],
    "thursday": ["09:00-12:00", "14:00-17:00"],
    "friday": ["09:00-12:00"]
  }
}
```

**Response**:
```json
{
  "id": 1,
  "user": 3,
  "username": "dr_wilson",
  "email": "dr.wilson@hospital.com",
  "first_name": "James",
  "last_name": "Wilson",
  "specialization": "Cardiology",
  "license_number": "MD-CARD-2024-001",
  "contact_number": "+1-555-0103",
  "office_address": "789 Medical Plaza, Suite 301, Doctor City, DC 54321",
  "years_of_experience": 15,
  "education": "MD from Harvard Medical School, Residency at Mayo Clinic",
  "certifications": "Board Certified in Cardiology, Fellow of American College of Cardiology",
  "consultation_fee": "250.00",
  "availability_schedule": {
    "monday": ["09:00-12:00", "14:00-17:00"],
    "tuesday": ["09:00-12:00", "14:00-17:00"],
    "wednesday": ["09:00-12:00"],
    "thursday": ["09:00-12:00", "14:00-17:00"],
    "friday": ["09:00-12:00"]
  },
  "created_at": "2024-01-10T15:45:00Z",
  "updated_at": "2024-01-10T15:45:00Z"
}
```

## Patient-Doctor Assignment Examples

### 7. Assign Patient to Doctor (Manager Only)

**Endpoint**: `POST /api/mappings/`
**Headers**: `Authorization: Bearer <manager_access_token>`

**Request**:
```json
{
  "patient": 1,
  "doctor": 1,
  "reason_for_assignment": "Patient requires cardiology consultation for hypertension management",
  "notes": "Initial assignment for cardiac evaluation"
}
```

**Response**:
```json
{
  "id": 1,
  "patient": 1,
  "doctor": 1,
  "patient_name": "Mary Doe",
  "doctor_name": "Dr. James Wilson - Cardiology",
  "assigned_by": 1,
  "assigned_by_username": "admin_john",
  "assigned_at": "2024-01-12T10:00:00Z",
  "reason_for_assignment": "Patient requires cardiology consultation for hypertension management",
  "is_active": true,
  "notes": "Initial assignment for cardiac evaluation"
}
```

### 8. List Patient Assignments (Patient View)

**Endpoint**: `GET /api/mappings/`
**Headers**: `Authorization: Bearer <patient_access_token>`

**Response**:
```json
[
  {
    "id": 1,
    "patient_name": "Mary Doe",
    "doctor_name": "Dr. James Wilson - Cardiology",
    "assigned_by_username": "admin_john",
    "assigned_at": "2024-01-12T10:00:00Z",
    "reason_for_assignment": "Patient requires cardiology consultation for hypertension management",
    "is_active": true,
    "notes": "Initial assignment for cardiac evaluation"
  }
]
```

## Appointment Management Examples

### 9. Create Appointment

**Endpoint**: `POST /api/appointments/`
**Headers**: `Authorization: Bearer <access_token>`

**Request**:
```json
{
  "patient": 1,
  "doctor": 1,
  "appointment_date": "2024-01-15T10:00:00Z",
  "duration_minutes": 30,
  "reason": "Regular cardiac checkup and medication review",
  "notes": "Follow-up appointment for hypertension management"
}
```

**Response**:
```json
{
  "id": 1,
  "patient": 1,
  "doctor": 1,
  "patient_name": "Mary Doe",
  "doctor_name": "Dr. James Wilson - Cardiology",
  "appointment_date": "2024-01-15T10:00:00Z",
  "duration_minutes": 30,
  "reason": "Regular cardiac checkup and medication review",
  "status": "scheduled",
  "notes": "Follow-up appointment for hypertension management",
  "diagnosis": "",
  "treatment_plan": "",
  "follow_up_date": null,
  "created_at": "2024-01-12T11:30:00Z",
  "updated_at": "2024-01-12T11:30:00Z"
}
```

### 10. Update Appointment Status (Doctor)

**Endpoint**: `PATCH /api/appointments/1/`
**Headers**: `Authorization: Bearer <doctor_access_token>`

**Request**:
```json
{
  "status": "completed",
  "diagnosis": "Hypertension well-controlled",
  "treatment_plan": "Continue current medication regimen",
  "follow_up_date": "2024-04-15"
}
```

**Response**:
```json
{
  "id": 1,
  "patient": 1,
  "doctor": 1,
  "patient_name": "Mary Doe",
  "doctor_name": "Dr. James Wilson - Cardiology",
  "appointment_date": "2024-01-15T10:00:00Z",
  "duration_minutes": 30,
  "reason": "Regular cardiac checkup and medication review",
  "status": "completed",
  "notes": "Follow-up appointment for hypertension management",
  "diagnosis": "Hypertension well-controlled",
  "treatment_plan": "Continue current medication regimen",
  "follow_up_date": "2024-04-15",
  "created_at": "2024-01-12T11:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

## Medical Records Examples

### 11. Create Medical Record (Doctor Only)

**Endpoint**: `POST /api/medical-records/`
**Headers**: `Authorization: Bearer <doctor_access_token>`

**Request**:
```json
{
  "patient": 1,
  "appointment": 1,
  "chief_complaint": "Follow-up for hypertension management",
  "symptoms": "Patient reports feeling well, no chest pain or shortness of breath",
  "diagnosis": "Essential hypertension, well-controlled",
  "treatment": "Continue current antihypertensive therapy",
  "medications_prescribed": "Lisinopril 10mg daily - continue, added Amlodipine 5mg daily",
  "lab_tests_ordered": "Basic metabolic panel, lipid profile in 3 months",
  "follow_up_instructions": "Continue low-sodium diet, regular exercise. Return in 3 months for routine follow-up."
}
```

**Response**:
```json
{
  "id": 1,
  "patient": 1,
  "doctor": 1,
  "appointment": 1,
  "patient_name": "Mary Doe",
  "doctor_name": "Dr. James Wilson - Cardiology",
  "record_date": "2024-01-15T10:30:00Z",
  "chief_complaint": "Follow-up for hypertension management",
  "symptoms": "Patient reports feeling well, no chest pain or shortness of breath",
  "diagnosis": "Essential hypertension, well-controlled",
  "treatment": "Continue current antihypertensive therapy",
  "medications_prescribed": "Lisinopril 10mg daily - continue, added Amlodipine 5mg daily",
  "lab_tests_ordered": "Basic metabolic panel, lipid profile in 3 months",
  "follow_up_instructions": "Continue low-sodium diet, regular exercise. Return in 3 months for routine follow-up.",
  "created_at": "2024-01-15T10:30:00Z"
}
```

### 12. List Medical Records (Patient View)

**Endpoint**: `GET /api/medical-records/`
**Headers**: `Authorization: Bearer <patient_access_token>`

**Response**:
```json
[
  {
    "id": 1,
    "patient_name": "Mary Doe",
    "doctor_name": "Dr. James Wilson - Cardiology",
    "record_date": "2024-01-15T10:30:00Z",
    "chief_complaint": "Follow-up for hypertension management",
    "diagnosis": "Essential hypertension, well-controlled",
    "treatment": "Continue current antihypertensive therapy",
    "medications_prescribed": "Lisinopril 10mg daily - continue, added Amlodipine 5mg daily",
    "follow_up_instructions": "Continue low-sodium diet, regular exercise. Return in 3 months for routine follow-up."
  }
]
```

## Error Handling Examples

### 13. Unauthorized Access

**Request**: `GET /api/patients/` without authentication token

**Response** (401 Unauthorized):
```json
{
  "detail": "Authentication credentials were not provided."
}
```

### 14. Role Permission Denied

**Request**: Patient trying to create assignment
**Endpoint**: `POST /api/mappings/`
**Headers**: `Authorization: Bearer <patient_access_token>`

**Response** (403 Forbidden):
```json
{
  "error": "Only managers can assign doctors to patients"
}
```

### 15. Validation Error

**Request**: Creating patient with invalid data
**Endpoint**: `POST /api/patients/`

**Request**:
```json
{
  "first_name": "",
  "last_name": "Doe",
  "date_of_birth": "invalid-date",
  "gender": "X"
}
```

**Response** (400 Bad Request):
```json
{
  "first_name": ["This field may not be blank."],
  "date_of_birth": ["Date has wrong format. Use one of these formats instead: YYYY-MM-DD."],
  "gender": ["\"X\" is not a valid choice."]
}
```

## API Usage Patterns

### Authentication Flow
1. Register user with role selection
2. Login to receive JWT tokens
3. Include access token in Authorization header for all requests
4. Refresh token when access token expires

### Role-Based Data Access
- **Manager**: Full system access for administration
- **Patient**: Personal data access only (own records)
- **Doctor**: Access to assigned patients and related data

### Error Handling
- Always check HTTP status codes
- Parse error messages for user feedback
- Handle token expiration with refresh flow
- Validate data before sending requests

This comprehensive API demonstration shows exactly how each endpoint is used, what data is expected, and what responses are returned for each user role in the healthcare management system.