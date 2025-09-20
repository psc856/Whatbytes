# healthcare/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from django.utils import timezone
from .models import (
    UserProfile, Patient, Doctor, PatientDoctorMapping, 
    Appointment, MedicalRecord
)

# Manager serializers (uses Django User model)
class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    
    class Meta:
        model = UserProfile
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 
                 'phone_number', 'address', 'created_at', 'updated_at']

# Universal registration serializer - handles all user types in separate tables
class UserRegistrationSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
    role = serializers.ChoiceField(choices=[('manager', 'Manager'), ('patient', 'Patient'), ('doctor', 'Doctor')])
    
    # Optional fields for all roles
    phone_number = serializers.CharField(max_length=15, required=False, allow_blank=True)
    address = serializers.CharField(required=False, allow_blank=True)
    
    # Patient-specific fields
    date_of_birth = serializers.DateField(required=False)
    gender = serializers.ChoiceField(choices=[('M', 'Male'), ('F', 'Female'), ('O', 'Other')], required=False)
    
    # Doctor-specific fields
    specialization = serializers.CharField(max_length=100, required=False)
    license_number = serializers.CharField(max_length=50, required=False)
    office_address = serializers.CharField(required=False, allow_blank=True)
    
    def validate(self, attrs):
        # Validate password match
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        
        # Validate role-specific required fields
        role = attrs.get('role')
        if role == 'patient':
            if not attrs.get('date_of_birth'):
                attrs['date_of_birth'] = '1990-01-01'  # Default
            if not attrs.get('gender'):
                attrs['gender'] = 'O'  # Default to Other
        elif role == 'doctor':
            if not attrs.get('specialization'):
                attrs['specialization'] = 'General Medicine'  # Default
            if not attrs.get('office_address'):
                attrs['office_address'] = attrs.get('address', '')
            if not attrs.get('license_number'):
                # Generate a temporary license number
                import uuid
                attrs['license_number'] = f"LIC-{str(uuid.uuid4())[:8].upper()}"
        
        return attrs
    
    def validate_username(self, value):
        # Check uniqueness across all three user tables
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Manager with this username already exists")
        if Patient.objects.filter(username=value).exists():
            raise serializers.ValidationError("Patient with this username already exists")
        if Doctor.objects.filter(username=value).exists():
            raise serializers.ValidationError("Doctor with this username already exists")
        return value
    
    def validate_email(self, value):
        # Check uniqueness across all three user tables
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Manager with this email already exists")
        if Patient.objects.filter(email=value).exists():
            raise serializers.ValidationError("Patient with this email already exists")
        if Doctor.objects.filter(email=value).exists():
            raise serializers.ValidationError("Doctor with this email already exists")
        return value
    
    def create(self, validated_data):
        role = validated_data.pop('role')
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        
        if role == 'manager':
            # Create Django User for managers ONLY
            user = User.objects.create_user(
                username=validated_data['username'],
                email=validated_data['email'],
                first_name=validated_data['first_name'],
                last_name=validated_data['last_name'],
                password=password
            )
            
            # Create UserProfile
            UserProfile.objects.create(
                user=user,
                role='manager',
                phone_number=validated_data.get('phone_number', ''),
                address=validated_data.get('address', '')
            )
            return {'user': user, 'role': 'manager'}
            
        elif role == 'patient':
            # Create independent Patient (NO Django User)
            patient = Patient.objects.create(
                username=validated_data['username'],
                email=validated_data['email'],
                first_name=validated_data['first_name'],
                last_name=validated_data['last_name'],
                date_of_birth=validated_data.get('date_of_birth'),
                gender=validated_data.get('gender'),
                contact_number=validated_data.get('phone_number', ''),
                address=validated_data.get('address', '')
            )
            patient.set_password(password)
            patient.save()
            return {'user': patient, 'role': 'patient'}
            
        elif role == 'doctor':
            # Create independent Doctor (NO Django User)
            doctor = Doctor.objects.create(
                username=validated_data['username'],
                email=validated_data['email'],
                first_name=validated_data['first_name'],
                last_name=validated_data['last_name'],
                contact_number=validated_data.get('phone_number', ''),
                office_address=validated_data.get('office_address', ''),
                specialization=validated_data.get('specialization'),
                license_number=validated_data.get('license_number')
            )
            doctor.set_password(password)
            doctor.save()
            return {'user': doctor, 'role': 'doctor'}

# Patient serializers
class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'date_of_birth', 
                 'gender', 'contact_number', 'address', 'medical_history', 'current_medications', 
                 'allergies', 'created_at', 'last_login']
        read_only_fields = ['id', 'created_at', 'last_login']

# Doctor serializers
class DoctorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Doctor
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'specialization', 
                 'license_number', 'contact_number', 'office_address', 'years_of_experience',
                 'education', 'certifications', 'consultation_fee', 'created_at', 'last_login']
        read_only_fields = ['id', 'created_at', 'last_login']

class PatientDoctorMappingSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    doctor_name = serializers.CharField(source='doctor.__str__', read_only=True)
    assigned_by_username = serializers.CharField(source='assigned_by.username', read_only=True)
    assigned_by = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), required=False, allow_null=True)
    
    class Meta:
        model = PatientDoctorMapping
        fields = ['id', 'patient', 'doctor', 'assigned_by', 'assigned_at', 'reason_for_assignment', 
                 'is_active', 'notes', 'patient_name', 'doctor_name', 'assigned_by_username']
        read_only_fields = ['id', 'assigned_at', 'patient_name', 'doctor_name', 'assigned_by_username']
    
    def validate(self, attrs):
        patient_id = attrs.get('patient')
        doctor_id = attrs.get('doctor')
        
        # Validate patient exists in Patient table
        if patient_id and not Patient.objects.filter(id=patient_id.id).exists():
            raise serializers.ValidationError("Invalid patient ID")
        
        # Validate doctor exists in Doctor table  
        if doctor_id and not Doctor.objects.filter(id=doctor_id.id).exists():
            raise serializers.ValidationError("Invalid doctor ID")
        
        # Check for existing active mapping
        if patient_id and doctor_id:
            existing = PatientDoctorMapping.objects.filter(
                patient=patient_id,
                doctor=doctor_id,
                is_active=True
            ).exists()
            if existing:
                raise serializers.ValidationError("This patient is already assigned to this doctor")
        
        return attrs
    
    def create(self, validated_data):
        # The assigned_by field is now optional in the database, so we can create without it
        print(f"Creating mapping with validated_data: {validated_data}")
        return super().create(validated_data)

class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    doctor_name = serializers.CharField(source='doctor.__str__', read_only=True)
    
    class Meta:
        model = Appointment
        fields = '__all__'

class MedicalRecordSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.__str__', read_only=True)
    doctor_name = serializers.CharField(source='doctor.__str__', read_only=True)
    
    class Meta:
        model = MedicalRecord
        fields = '__all__'

class PatientDetailSerializer(serializers.ModelSerializer):
    """Detailed patient info with relationships"""
    assigned_doctors = serializers.SerializerMethodField()
    appointments = AppointmentSerializer(many=True, read_only=True)
    medical_records = MedicalRecordSerializer(many=True, read_only=True)
    
    class Meta:
        model = Patient
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'date_of_birth', 
                 'gender', 'contact_number', 'address', 'medical_history', 'current_medications', 
                 'allergies', 'assigned_doctors', 'appointments', 'medical_records', 'created_at']
    
    def get_assigned_doctors(self, obj):
        mappings = obj.doctor_assignments.filter(is_active=True)
        return DoctorSerializer([mapping.doctor for mapping in mappings], many=True).data

class DoctorDetailSerializer(serializers.ModelSerializer):
    """Detailed doctor info with relationships"""
    assigned_patients = serializers.SerializerMethodField()
    appointments = AppointmentSerializer(many=True, read_only=True)
    created_records = MedicalRecordSerializer(many=True, read_only=True)
    
    class Meta:
        model = Doctor
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'specialization', 
                 'license_number', 'contact_number', 'office_address', 'years_of_experience',
                 'education', 'certifications', 'consultation_fee', 'assigned_patients', 
                 'appointments', 'created_records', 'created_at']
    
    def get_assigned_patients(self, obj):
        mappings = obj.patient_assignments.filter(is_active=True)
        return PatientSerializer([mapping.patient for mapping in mappings], many=True).data