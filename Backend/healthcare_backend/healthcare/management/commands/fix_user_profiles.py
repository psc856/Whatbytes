from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from healthcare.models import UserProfile, Patient, Doctor

class Command(BaseCommand):
    help = 'Create missing Patient and Doctor records for existing users'
    
    def handle(self, *args, **options):
        self.stdout.write('Creating missing Patient and Doctor records...')
        
        created_patients = 0
        created_doctors = 0
        
        # Get all user profiles
        profiles = UserProfile.objects.all()
        
        for profile in profiles:
            user = profile.user
            
            if profile.role == 'patient':
                # Check if Patient record exists
                if not hasattr(user, 'patient_profile'):
                    Patient.objects.create(
                        user=user,
                        first_name=user.first_name or 'Patient',
                        last_name=user.last_name or 'User',
                        contact_number=profile.phone_number or '0000000000',
                        address=profile.address or 'No address provided',
                        date_of_birth='1990-01-01',  # Default date
                        gender='O'  # Default to Other
                    )
                    created_patients += 1
                    self.stdout.write(f'Created Patient record for {user.username}')
                    
            elif profile.role == 'doctor':
                # Check if Doctor record exists
                if not hasattr(user, 'doctor_profile'):
                    Doctor.objects.create(
                        user=user,
                        first_name=user.first_name or 'Doctor',
                        last_name=user.last_name or 'User',
                        contact_number=profile.phone_number or '0000000000',
                        office_address=profile.address or 'No address provided',
                        specialization='General Medicine',  # Default specialization
                        years_of_experience=0
                    )
                    created_doctors += 1
                    self.stdout.write(f'Created Doctor record for {user.username}')
        
        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created {created_patients} Patient records and {created_doctors} Doctor records'
            )
        )