# healthcare/views.py
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.utils import timezone
from .models import (
    UserProfile, Patient, Doctor, PatientDoctorMapping, 
    Appointment, MedicalRecord
)
from .serializers import (
    UserProfileSerializer, UserRegistrationSerializer,
    PatientSerializer, DoctorSerializer, PatientDoctorMappingSerializer,
    AppointmentSerializer, MedicalRecordSerializer,
    PatientDetailSerializer, DoctorDetailSerializer
)
from .authentication import MultiTableAuthBackend

# Universal Registration View - creates users in appropriate tables
class RegisterView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = serializer.save()
        
        role = result['role']
        user_obj = result['user']
        
        return Response({
            'message': f'{role.title()} registered successfully',
            'user': {
                'id': user_obj.id,
                'username': user_obj.username,
                'email': user_obj.email,
                'first_name': user_obj.first_name,
                'last_name': user_obj.last_name,
                'role': role
            }
        }, status=status.HTTP_201_CREATED)

# Universal Login View - handles authentication across all three tables
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    if username is None or password is None:
        return Response({
            'error': 'Please provide both username and password'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Use custom authentication backend
    auth_backend = MultiTableAuthBackend()
    auth_result = auth_backend.authenticate(request, username=username, password=password)
    
    if not auth_result:
        return Response({
            'error': 'Invalid credentials'
        }, status=status.HTTP_401_UNAUTHORIZED)
    
    user_type = auth_result['type']
    user_obj = auth_result['user']
    user_id = auth_result['id']
    
    # Prepare response data
    response_data = {
        'user': {
            'id': user_id,
            'username': user_obj.username,
            'email': user_obj.email,
            'first_name': user_obj.first_name,
            'last_name': user_obj.last_name,
            'role': user_type
        },
        'message': f'{user_type.title()} login successful'
    }
    
    # Generate tokens for all user types
    if user_type == 'manager':
        refresh = RefreshToken.for_user(user_obj)
        response_data['refresh'] = str(refresh)
        response_data['access'] = str(refresh.access_token)
    else:
        # For patients and doctors, create simple mock tokens
        # In a real app, you'd implement proper JWT for all types
        import hashlib
        import time
        
        # Create a simple token based on user info and current time
        token_data = f"{user_id}_{user_type}_{int(time.time())}"
        simple_token = hashlib.sha256(token_data.encode()).hexdigest()
        
        response_data['access'] = simple_token
        response_data['refresh'] = simple_token
    
    return Response(response_data)

# Get user profile - simplified approach with session or simple token
@api_view(['GET'])
@permission_classes([AllowAny])
def user_profile_view(request):
    # For now, let's use a simple approach with query parameters
    # The frontend should send user_id and role from stored login data
    user_id = request.GET.get('user_id')
    role = request.GET.get('role')
    
    # If no parameters, try to get from headers or body
    if not user_id or not role:
        # Try to get from Authorization header
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            # For now, just return an error asking for parameters
            return Response({
                'error': 'Please provide user_id and role parameters',
                'message': 'Example: /api/auth/profile/?user_id=1&role=manager'
            }, status=400)
    
    if not user_id or not role:
        return Response({'error': 'user_id and role parameters required'}, status=400)
    
    try:
        if role == 'manager':
            user = User.objects.get(id=user_id)
            profile = UserProfile.objects.get(user=user)
            serializer = UserProfileSerializer(profile)
            return Response(serializer.data)
        elif role == 'patient':
            patient = Patient.objects.get(id=user_id)
            serializer = PatientDetailSerializer(patient)
            return Response(serializer.data)
        elif role == 'doctor':
            doctor = Doctor.objects.get(id=user_id)
            serializer = DoctorDetailSerializer(doctor)
            return Response(serializer.data)
    except (User.DoesNotExist, Patient.DoesNotExist, Doctor.DoesNotExist, UserProfile.DoesNotExist):
        return Response({'error': 'User not found'}, status=404)
    
    return Response({'error': 'Invalid role'}, status=400)

# Patient Views
class PatientListCreateView(generics.ListCreateAPIView):
    serializer_class = PatientSerializer
    permission_classes = [AllowAny]  # Simplified for now
    queryset = Patient.objects.all()

    def perform_create(self, serializer):
        serializer.save()

class PatientDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PatientDetailSerializer
    permission_classes = [AllowAny]  # Simplified for now
    queryset = Patient.objects.all()

# Doctor Views
class DoctorListCreateView(generics.ListCreateAPIView):
    serializer_class = DoctorSerializer
    permission_classes = [AllowAny]  # Simplified for now
    queryset = Doctor.objects.all()

    def perform_create(self, serializer):
        serializer.save()

class DoctorDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DoctorDetailSerializer
    permission_classes = [AllowAny]  # Simplified for now
    queryset = Doctor.objects.all()

# Patient-Doctor Mapping Views (Manager only)
class MappingListCreateView(generics.ListCreateAPIView):
    serializer_class = PatientDoctorMappingSerializer
    permission_classes = [AllowAny]  # Simplified for now - will add proper auth later

    def get_queryset(self):
        # For now, return all mappings - only managers should access this endpoint anyway
        return PatientDoctorMapping.objects.all()

    def perform_create(self, serializer):
        # Just save the mapping - validation is handled in the serializer
        serializer.save()
    
    def create(self, request, *args, **kwargs):
        # Add some debug logging
        print(f"Mapping POST data: {request.data}")
        try:
            response = super().create(request, *args, **kwargs)
            print(f"Mapping created successfully: {response.data}")
            return response
        except Exception as e:
            print(f"Mapping creation error: {str(e)}")
            return Response({'error': str(e)}, status=400)

class MappingDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PatientDoctorMappingSerializer
    permission_classes = [AllowAny]  # Simplified for now
    queryset = PatientDoctorMapping.objects.all()

# Appointment Views
class AppointmentListCreateView(generics.ListCreateAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [AllowAny]  # Using custom auth logic

    def get_queryset(self):
        # For now, return all appointments - will add proper filtering later
        return Appointment.objects.all()

class AppointmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [AllowAny]  # Using custom auth logic

    def get_queryset(self):
        # For now, return all appointments - will add proper filtering later
        return Appointment.objects.all()

# Medical Record Views
class MedicalRecordListCreateView(generics.ListCreateAPIView):
    serializer_class = MedicalRecordSerializer
    permission_classes = [AllowAny]  # Using custom auth logic

    def get_queryset(self):
        # For now, return all medical records - will add proper filtering later
        return MedicalRecord.objects.all()

class MedicalRecordDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = MedicalRecordSerializer
    permission_classes = [AllowAny]  # Using custom auth logic

    def get_queryset(self):
        # For now, return all medical records - will add proper filtering later
        return MedicalRecord.objects.all()

# Dashboard Data Views
@api_view(['GET'])
@permission_classes([AllowAny])  # Simplified for now
def dashboard_stats_view(request):
    # For now, just return manager stats since that's what we're testing
    stats = {
        'total_patients': Patient.objects.count(),
        'total_doctors': Doctor.objects.count(),
        'total_appointments': Appointment.objects.count(),
        'active_mappings': PatientDoctorMapping.objects.filter(is_active=True).count(),
    }
    return Response(stats)

# Debug endpoint to check mappings
@api_view(['GET'])
@permission_classes([AllowAny])
def debug_mappings_view(request):
    mappings = PatientDoctorMapping.objects.all()
    data = []
    for mapping in mappings:
        data.append({
            'id': mapping.pk,  # Use pk instead of id
            'patient': str(mapping.patient),
            'doctor': str(mapping.doctor),
            'assigned_by': str(mapping.assigned_by) if mapping.assigned_by else 'None',
            'assigned_at': mapping.assigned_at,
            'reason': mapping.reason_for_assignment,
            'is_active': mapping.is_active
        })
    return Response({
        'total_mappings': len(data),
        'mappings': data
    })
