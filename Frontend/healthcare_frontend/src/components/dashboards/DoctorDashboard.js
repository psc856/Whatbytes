import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const DoctorDashboard = () => {
  const { getAuthHeaders, user } = useAuth();
  const [stats, setStats] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [assignedPatients, setAssignedPatients] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const fetchDoctorData = async () => {
    try {
      const headers = getAuthHeaders();
      
      // Fetch dashboard stats
      const statsResponse = await fetch('http://localhost:8000/api/dashboard/stats/', {
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

      // Fetch appointments
      const appointmentsResponse = await fetch('http://localhost:8000/api/appointments/', {
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
      if (appointmentsResponse.ok) {
        const appointmentsData = await appointmentsResponse.json();
        const allAppointments = appointmentsData.results || appointmentsData;
        
        // Filter appointments for this doctor
        const doctorAppointments = allAppointments.filter(apt => apt.doctor === user.id);
        setAppointments(doctorAppointments);
        
        // Calculate upcoming appointments (scheduled or confirmed)
        const upcomingAppointments = doctorAppointments.filter(apt => 
          ['scheduled', 'confirmed'].includes(apt.status)
        );
        
        // Calculate completed visits
        const completedVisits = doctorAppointments.filter(apt => 
          apt.status === 'completed'
        );
        
        // Update stats with calculated values
        setStats(prevStats => ({
          ...prevStats,
          upcoming_appointments: upcomingAppointments.length,
          completed_visits: completedVisits.length
        }));
      }

      // Fetch assigned patients through mappings
      const mappingsResponse = await fetch('http://localhost:8000/api/mappings/', {
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
      if (mappingsResponse.ok) {
        const mappingsData = await mappingsResponse.json();
        console.log('Doctor Dashboard - User object:', user);
        console.log('Doctor Dashboard - All mappings:', mappingsData);
        
        // Filter mappings to show only patients assigned to this doctor
        const doctorMappings = (mappingsData.results || mappingsData).filter(mapping => {
          console.log(`DETAILED COMPARISON:`);
          console.log(`- mapping.doctor: ${mapping.doctor} (type: ${typeof mapping.doctor})`);
          console.log(`- user.id: ${user.id} (type: ${typeof user.id})`);
          console.log(`- mapping.is_active: ${mapping.is_active}`);
          const matches = mapping.doctor === user.id && mapping.is_active;
          console.log(`- matches: ${matches}`);
          return matches;
        });
        console.log('Doctor Dashboard - Filtered mappings:', doctorMappings);
        setAssignedPatients(doctorMappings);
        
        // Update stats with actual assigned patients count
        setStats(prevStats => ({
          ...prevStats,
          assigned_patients: doctorMappings.length
        }));
      }

      // Fetch medical records
      const recordsResponse = await fetch('http://localhost:8000/api/medical-records/', {
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
      if (recordsResponse.ok) {
        const recordsData = await recordsResponse.json();
        const allRecords = recordsData.results || recordsData;
        
        // Filter medical records for this doctor
        const doctorRecords = allRecords.filter(record => record.doctor === user.id);
        setMedicalRecords(doctorRecords);
        
        // Update stats with medical records count
        setStats(prevStats => ({
          ...prevStats,
          medical_records: doctorRecords.length
        }));
      }

    } catch (error) {
      console.error('Error fetching doctor data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color, subtext }) => (
    <div className={`${color} rounded-xl p-6 text-white shadow-lg`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/80 text-sm font-medium">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subtext && <p className="text-white/60 text-xs mt-1">{subtext}</p>}
        </div>
        <div className="text-white/60">
          {icon}
        </div>
      </div>
    </div>
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100';
      case 'no_show':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100';
    }
  };

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      const headers = getAuthHeaders();
      const response = await fetch(`http://localhost:8000/api/appointments/${appointmentId}/`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        alert('Appointment status updated successfully!');
        fetchDoctorData(); // Refresh data
      } else {
        alert('Failed to update appointment status');
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
      alert('Network error. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dr. {user?.first_name || user?.username}'s Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your patients and appointments</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Assigned Patients"
          value={stats.assigned_patients || 0}
          color="bg-gradient-to-r from-blue-500 to-blue-600"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
            </svg>
          }
        />
        
        <StatCard
          title="Upcoming Appointments"
          value={stats.upcoming_appointments || 0}
          color="bg-gradient-to-r from-green-500 to-green-600"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        
        <StatCard
          title="Completed Visits"
          value={stats.completed_visits || 0}
          color="bg-gradient-to-r from-purple-500 to-purple-600"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        
        <StatCard
          title="Medical Records"
          value={medicalRecords.length || 0}
          color="bg-gradient-to-r from-orange-500 to-orange-600"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {['overview', 'appointments', 'patients', 'records'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's Appointments */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Today's Schedule</h3>
            <div className="space-y-3">
              {appointments.filter(apt => {
                const today = new Date().toDateString();
                const aptDate = new Date(apt.appointment_date).toDateString();
                return today === aptDate;
              }).slice(0, 5).map((appointment, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div>
                    <p className="font-medium">{appointment.patient_name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{appointment.reason}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(appointment.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              {appointments.filter(apt => {
                const today = new Date().toDateString();
                const aptDate = new Date(apt.appointment_date).toDateString();
                return today === aptDate;
              }).length === 0 && (
                <p className="text-gray-500 text-center py-4">No appointments today</p>
              )}
            </div>
          </div>

          {/* Recent Patient Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {stats.recent_appointments && stats.recent_appointments.length > 0 ? (
                stats.recent_appointments.slice(0, 5).map((appointment, index) => (
                  <div key={index} className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {appointment.patient_name?.split(' ').map(n => n[0]).join('') || 'P'}
                    </div>
                    <div className="ml-3 flex-1">
                      <p className="font-medium">{appointment.patient_name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(appointment.appointment_date).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No recent activity</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4">All Appointments</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {appointment.patient_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(appointment.appointment_date).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                      {appointment.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <select
                        value={appointment.status}
                        onChange={(e) => updateAppointmentStatus(appointment.id, e.target.value)}
                        className="text-sm border rounded px-2 py-1"
                      >
                        <option value="scheduled">Scheduled</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="no_show">No Show</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {appointments.length === 0 && (
              <p className="text-center py-8 text-gray-500">No appointments found</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'patients' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4">Assigned Patients</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignedPatients.map((mapping, index) => (
              <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {mapping.patient_name?.split(' ').map(n => n[0]).join('') || 'P'}
                  </div>
                  <div className="ml-3">
                    <h4 className="font-semibold">{mapping.patient_name}</h4>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      mapping.is_active 
                        ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                        : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                    }`}>
                      {mapping.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <p><strong>Assigned:</strong> {new Date(mapping.assigned_at).toLocaleDateString()}</p>
                  {mapping.reason_for_assignment && (
                    <p><strong>Reason:</strong> {mapping.reason_for_assignment}</p>
                  )}
                  <p><strong>Assigned By:</strong> {mapping.assigned_by_username}</p>
                </div>
              </div>
            ))}
            {assignedPatients.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500">
                No assigned patients found
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4">Medical Records Created</h3>
          <div className="space-y-4">
            {medicalRecords.map((record) => (
              <div key={record.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold">{record.patient_name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {record.chief_complaint} - {new Date(record.record_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Symptoms:</strong>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{record.symptoms}</p>
                  </div>
                  <div>
                    <strong>Diagnosis:</strong>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{record.diagnosis}</p>
                  </div>
                  <div>
                    <strong>Treatment:</strong>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{record.treatment}</p>
                  </div>
                  {record.medications_prescribed && (
                    <div>
                      <strong>Medications:</strong>
                      <p className="text-gray-600 dark:text-gray-400 mt-1">{record.medications_prescribed}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {medicalRecords.length === 0 && (
              <p className="text-center py-8 text-gray-500">No medical records found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;