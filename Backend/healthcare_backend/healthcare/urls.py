# healthcare/urls.py
from django.urls import path
from .views import (
    RegisterView, login_view, user_profile_view, dashboard_stats_view, debug_mappings_view,
    PatientListCreateView, PatientDetailView,
    DoctorListCreateView, DoctorDetailView,
    MappingListCreateView, MappingDetailView,
    AppointmentListCreateView, AppointmentDetailView,
    MedicalRecordListCreateView, MedicalRecordDetailView
)
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # Authentication URLs
    path('api/auth/register/', RegisterView.as_view(), name='register'),
    path('api/auth/login/', login_view, name='login'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/profile/', user_profile_view, name='user_profile'),
    
    # Dashboard URLs
    path('api/dashboard/stats/', dashboard_stats_view, name='dashboard_stats'),
    path('api/debug/mappings/', debug_mappings_view, name='debug_mappings'),

    # Patient URLs
    path('api/patients/', PatientListCreateView.as_view(), name='patient_list_create'),
    path('api/patients/<int:pk>/', PatientDetailView.as_view(), name='patient_detail'),

    # Doctor URLs
    path('api/doctors/', DoctorListCreateView.as_view(), name='doctor_list_create'),
    path('api/doctors/<int:pk>/', DoctorDetailView.as_view(), name='doctor_detail'),

    # Patient-Doctor Mapping URLs (Manager/Admin functionality)
    path('api/mappings/', MappingListCreateView.as_view(), name='mapping_list_create'),
    path('api/mappings/<int:pk>/', MappingDetailView.as_view(), name='mapping_detail'),
    
    # Appointment URLs
    path('api/appointments/', AppointmentListCreateView.as_view(), name='appointment_list_create'),
    path('api/appointments/<int:pk>/', AppointmentDetailView.as_view(), name='appointment_detail'),
    
    # Medical Record URLs
    path('api/medical-records/', MedicalRecordListCreateView.as_view(), name='medical_record_list_create'),
    path('api/medical-records/<int:pk>/', MedicalRecordDetailView.as_view(), name='medical_record_detail'),
]