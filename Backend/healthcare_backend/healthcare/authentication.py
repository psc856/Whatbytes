# healthcare/authentication.py
from django.contrib.auth.backends import BaseBackend
from django.contrib.auth.models import User
from django.utils import timezone
from .models import Patient, Doctor, UserProfile

class MultiTableAuthBackend(BaseBackend):
    """
    Custom authentication backend that handles three separate user tables:
    - Managers: auth_user table (Django's User model)
    - Patients: healthcare_patient table 
    - Doctors: healthcare_doctor table
    """
    
    def authenticate(self, request, username=None, password=None, **kwargs):
        if username is None or password is None:
            return None
        
        # Try Manager authentication (Django User model)
        try:
            user = User.objects.get(username=username)
            if user.check_password(password):
                # Ensure this user has a manager profile
                profile, created = UserProfile.objects.get_or_create(
                    user=user,
                    defaults={'role': 'manager'}
                )
                user.last_login = timezone.now()
                user.save()
                # Return a special object indicating manager auth
                return {'type': 'manager', 'user': user, 'id': user.id}
        except User.DoesNotExist:
            pass
        
        # Try Patient authentication
        try:
            patient = Patient.objects.get(username=username)
            if patient.check_password(password):
                patient.last_login = timezone.now()
                patient.save()
                return {'type': 'patient', 'user': patient, 'id': patient.id}
        except Patient.DoesNotExist:
            pass
        
        # Try Doctor authentication
        try:
            doctor = Doctor.objects.get(username=username)
            if doctor.check_password(password):
                doctor.last_login = timezone.now()
                doctor.save()
                return {'type': 'doctor', 'user': doctor, 'id': doctor.id}
        except Doctor.DoesNotExist:
            pass
        
        return None
    
    def get_user(self, user_id):
        # This method is required but not used in our custom system
        try:
            return User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return None