import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const PatientDashboard = () => {
  const { getAuthHeaders, user } = useAuth();
  const [stats, setStats] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [assignedDoctors, setAssignedDoctors] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchPatientData();
  }, []);

  const fetchPatientData = async () => {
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
        setAppointments(appointmentsData.results || appointmentsData);
      }

      // Fetch assigned doctors through mappings
      const mappingsResponse = await fetch('http://localhost:8000/api/mappings/', {
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
      if (mappingsResponse.ok) {
        const mappingsData = await mappingsResponse.json();
        console.log('Patient Dashboard - User object:', user);
        console.log('Patient Dashboard - All mappings:', mappingsData);
        
        // Filter mappings to show only doctors assigned to this patient
        const patientMappings = (mappingsData.results || mappingsData).filter(mapping => {
          console.log(`DETAILED COMPARISON:`);
          console.log(`- mapping.patient: ${mapping.patient} (type: ${typeof mapping.patient})`);
          console.log(`- user.id: ${user.id} (type: ${typeof user.id})`);
          console.log(`- mapping.is_active: ${mapping.is_active}`);
          const matches = mapping.patient === user.id && mapping.is_active;
          console.log(`- matches: ${matches}`);
          return matches;
        });
        console.log('Patient Dashboard - Filtered mappings:', patientMappings);
        setAssignedDoctors(patientMappings);
        
        // Update stats with actual assigned doctors count
        setStats(prevStats => ({
          ...prevStats,
          assigned_doctors: patientMappings.length
        }));
      }

      // Fetch medical records
      const recordsResponse = await fetch('http://localhost:8000/api/medical-records/', {
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
      if (recordsResponse.ok) {
        const recordsData = await recordsResponse.json();
        setMedicalRecords(recordsData.results || recordsData);
      }

    } catch (error) {
      console.error('Error fetching patient data:', error);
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
            Welcome, {user?.first_name || user?.username}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Your healthcare dashboard</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Assigned Doctors"
          value={stats.assigned_doctors || 0}
          color="bg-gradient-to-r from-blue-500 to-blue-600"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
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
          value={stats.completed_appointments || 0}
          color="bg-gradient-to-r from-purple-500 to-purple-600"
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {['overview', 'appointments', 'doctors', 'records'].map((tab) => (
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
          {/* Recent Appointments */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Recent Appointments</h3>
            <div className="space-y-3">
              {stats.recent_appointments && stats.recent_appointments.length > 0 ? (
                stats.recent_appointments.slice(0, 5).map((appointment, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div>
                      <p className="font-medium">{appointment.doctor_name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{appointment.reason}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(appointment.appointment_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No recent appointments</p>
              )}
            </div>
          </div>

          {/* Assigned Doctors */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Your Assigned Doctors</h3>
            <div className="space-y-3">
              {assignedDoctors.length > 0 ? (
                assignedDoctors.slice(0, 5).map((mapping, index) => (
                  <div key={index} className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {mapping.doctor_name?.split(' ').map(n => n[0]).join('') || 'Dr'}
                    </div>
                    <div className="ml-3 flex-1">
                      <p className="font-medium">{mapping.doctor_name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Assigned {new Date(mapping.assigned_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      mapping.is_active 
                        ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                        : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                    }`}>
                      {mapping.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No assigned doctors</p>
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
                    Doctor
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
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {appointment.doctor_name}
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

      {activeTab === 'doctors' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4">Your Healthcare Team</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignedDoctors.map((mapping, index) => (
              <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {mapping.doctor_name?.split(' ').map(n => n[0]).join('') || 'Dr'}
                  </div>
                  <div className="ml-3">
                    <h4 className="font-semibold">{mapping.doctor_name}</h4>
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
                  {mapping.notes && (
                    <p><strong>Notes:</strong> {mapping.notes}</p>
                  )}
                </div>
              </div>
            ))}
            {assignedDoctors.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500">
                No assigned doctors found
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4">Medical Records</h3>
          <div className="space-y-4">
            {medicalRecords.map((record) => (
              <div key={record.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold">{record.chief_complaint}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      By {record.doctor_name} on {new Date(record.record_date).toLocaleDateString()}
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
                {record.follow_up_instructions && (
                  <div className="mt-3">
                    <strong>Follow-up Instructions:</strong>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{record.follow_up_instructions}</p>
                  </div>
                )}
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

export default PatientDashboard;