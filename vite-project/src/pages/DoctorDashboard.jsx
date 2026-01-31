import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { apiFetch } from '../services/api'

export default function DoctorDashboard() {
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('appointments')
  const [schedule, setSchedule] = useState([])

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      navigate('/doctor-login')
      return
    }

    const user = JSON.parse(userData)
    if (user.role !== 'doctor') {
      navigate('/doctor-login')
      return
    }

    setDoctor(user)
    loadDashboardData(token)
  }, [navigate])

  const loadDashboardData = async (token) => {
    try {
      const [appointmentsData, schedulesData] = await Promise.all([
        apiFetch('/api/doctors/appointments', { token }),
        apiFetch('/api/schedules/my-schedules', { token })
      ])

      setAppointments(appointmentsData.appointments || [])
      setSchedule(schedulesData.schedules || [])
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/doctor-login')
  }

  const viewPatientHistory = async (patientId) => {
    const token = localStorage.getItem('token')
    try {
      const data = await apiFetch(`/api/doctors/patients/${patientId}/history`, { token })
      alert(`Medical History:\n${JSON.stringify(data.medicalHistory, null, 2)}`)
    } catch (error) {
      alert(error.message || 'Failed to load medical history')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Welcome, Dr. {doctor?.name}</h1>
              <p className="text-gray-600 mt-1">{doctor?.specialization}</p>
              <p className="text-sm text-gray-500">Doctor ID: {doctor?.doctorId}</p>
            </div>
            <div className="flex gap-4">
              <Link
                to="/doctor-schedule"
                className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium"
              >
                Manage Schedule
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('appointments')}
                className={`${activeTab === 'appointments'
                  ? 'border-teal-500 text-teal-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                Appointments ({appointments.length})
              </button>
              <button
                onClick={() => setActiveTab('schedule')}
                className={`${activeTab === 'schedule'
                  ? 'border-teal-500 text-teal-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                My Schedule
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'appointments' && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Patient Appointments</h2>
              {appointments.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No appointments scheduled</p>
              ) : (
                <div className="space-y-4">
                  {appointments.map((apt) => (
                    <div key={apt._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-900">{apt.patient?.name}</h3>
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              {apt.status || 'Scheduled'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">Email: {apt.patient?.email}</p>
                          <p className="text-sm text-gray-600">Date: {formatDate(apt.datetime)}</p>
                        </div>
                        <button
                          onClick={() => viewPatientHistory(apt.patient?._id)}
                          className="px-3 py-2 bg-teal-50 text-teal-700 rounded hover:bg-teal-100 text-sm font-medium"
                        >
                          View Medical History
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">My Schedule</h2>
                <Link
                  to="/doctor-schedule"
                  className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm font-medium"
                >
                  Manage Schedule
                </Link>
              </div>

              {schedule.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No schedules created yet</p>
                  <Link
                    to="/doctor-schedule"
                    className="inline-block px-6 py-3 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 font-medium"
                  >
                    Create Your First Schedule
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {schedule.map((daySchedule) => (
                    <div key={daySchedule._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-semibold text-lg text-gray-900">
                          {new Date(daySchedule.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                        </h3>
                        <span className={`text-xs px-2 py-1 rounded ${daySchedule.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {daySchedule.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {daySchedule.timeSlots.map((slot, idx) => (
                          <div key={idx} className="text-sm bg-gray-50 p-2 rounded">
                            <p className="font-medium text-gray-700">{slot.startTime} - {slot.endTime}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {slot.slots.filter(s => !s.isBooked).length} slots available
                            </p>
                          </div>
                        ))}
                      </div>

                      {daySchedule.notes && (
                        <p className="text-xs text-gray-500 mt-3 italic border-t pt-2">{daySchedule.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
