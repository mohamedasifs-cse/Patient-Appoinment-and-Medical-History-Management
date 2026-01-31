import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { apiFetch } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function ViewHistory() {
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const [history, setHistory] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('appointments')

  useEffect(() => {
    if (!user || !token) {
      navigate('/login')
      return
    }
    loadData()
  }, [user, token, navigate])

  const loadData = async () => {
    setLoading(true)
    try {
      // Load appointments
      const appointmentsData = await apiFetch('/api/appointments', { token })
      setAppointments(appointmentsData.appointments || [])

      // Load medical history
      try {
        const historyData = await apiFetch('/api/history/my', { token })
        setHistory(historyData.history || null)
      } catch (historyErr) {
        // History might not exist yet, that's okay
        console.log('No medical history found')
      }
    } catch (err) {
      setError(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your history...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">My Medical History</h1>

          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Tabs */}
          <div className="mb-6 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('appointments')}
                className={`${activeTab === 'appointments'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                Appointments ({appointments.length})
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`${activeTab === 'history'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                Medical Notes
              </button>
            </nav>
          </div>

          {/* Appointments Tab */}
          {activeTab === 'appointments' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Your Appointments</h2>
              {appointments.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-gray-500 mb-4">No appointments found</p>
                  <button
                    onClick={() => navigate('/book-appointment')}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                  >
                    Book Your First Appointment
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments.map((apt) => (
                    <div key={apt._id} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition bg-white">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg text-gray-900">
                              Dr. {apt.doctor?.name || 'Unknown'}
                            </h3>
                            <span className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusColor(apt.status)}`}>
                              {apt.status || 'Scheduled'}
                            </span>
                          </div>
                          <p className="text-sm text-indigo-600 font-medium mb-1">
                            {apt.doctor?.specialization || 'General'}
                          </p>
                          <div className="flex items-center text-gray-600 text-sm mt-2">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {formatDate(apt.datetime)}
                          </div>
                          {apt.reason && (
                            <p className="text-sm text-gray-500 mt-2">
                              <span className="font-medium">Reason:</span> {apt.reason}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Medical History Tab */}
          {activeTab === 'history' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Medical Notes & History</h2>
              {!history ? (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-gray-500">No medical history recorded yet</p>
                  <p className="text-sm text-gray-400 mt-2">Your medical history will be updated as you book appointments</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Notes */}
                  {history.notes && (
                    <div className="bg-indigo-50 rounded-lg p-5 border border-indigo-200">
                      <h3 className="font-semibold text-indigo-900 mb-3">Appointment Notes</h3>
                      <div className="text-gray-700 whitespace-pre-line">{history.notes}</div>
                    </div>
                  )}

                  {/* Conditions */}
                  {history.conditions && history.conditions.length > 0 && (
                    <div className="bg-blue-50 rounded-lg p-5 border border-blue-200">
                      <h3 className="font-semibold text-blue-900 mb-3">Medical Conditions</h3>
                      <div className="flex flex-wrap gap-2">
                        {history.conditions.map((condition, idx) => (
                          <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {condition}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Medications */}
                  {history.medications && history.medications.length > 0 && (
                    <div className="bg-green-50 rounded-lg p-5 border border-green-200">
                      <h3 className="font-semibold text-green-900 mb-3">Current Medications</h3>
                      <div className="flex flex-wrap gap-2">
                        {history.medications.map((medication, idx) => (
                          <span key={idx} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                            {medication}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Allergies */}
                  {history.allergies && history.allergies.length > 0 && (
                    <div className="bg-red-50 rounded-lg p-5 border border-red-200">
                      <h3 className="font-semibold text-red-900 mb-3">Allergies</h3>
                      <div className="flex flex-wrap gap-2">
                        {history.allergies.map((allergy, idx) => (
                          <span key={idx} className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                            {allergy}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
