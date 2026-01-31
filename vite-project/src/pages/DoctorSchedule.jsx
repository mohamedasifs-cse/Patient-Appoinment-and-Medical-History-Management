import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { apiFetch } from '../services/api'

export default function DoctorSchedule() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const [formData, setFormData] = useState({
    date: '',
    dayOfWeek: 'Monday',
    startTime: '09:00',
    endTime: '17:00',
    slotDuration: 30,
    notes: ''
  })

  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (!formData.date || !formData.dayOfWeek || !formData.startTime || !formData.endTime) {
        setError('Please fill all required fields')
        setLoading(false)
        return
      }

      const scheduleData = await apiFetch('/api/schedules/create', {
        method: 'POST',
        body: {
          date: formData.date,
          dayOfWeek: formData.dayOfWeek,
          timeSlots: [
            {
              startTime: formData.startTime,
              endTime: formData.endTime,
              slotDuration: parseInt(formData.slotDuration)
            }
          ],
          notes: formData.notes
        },
        token
      })

      setSuccess('Schedule created successfully!')
      setFormData({
        date: '',
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '17:00',
        slotDuration: 30,
        notes: ''
      })
      
      // Refresh schedules
      fetchSchedules()
    } catch (err) {
      setError(err.message || 'Failed to create schedule')
    } finally {
      setLoading(false)
    }
  }

  const fetchSchedules = async () => {
    try {
      const data = await apiFetch('/api/schedules/my-schedules', {
        method: 'GET',
        token
      })
      setSchedules(data.schedules || [])
    } catch (err) {
      console.error('Failed to fetch schedules:', err)
    }
  }

  // Fetch schedules on mount
  useState(() => {
    if (token) fetchSchedules()
  }, [token])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-blue-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Schedule Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Schedule</h2>

            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded mb-6">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded mb-6">
                <p className="text-sm text-green-700">{success}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Day of Week *</label>
                <select
                  name="dayOfWeek"
                  value={formData.dayOfWeek}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  {daysOfWeek.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Time *</label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Time *</label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Slot Duration (minutes)</label>
                <select
                  name="slotDuration"
                  value={formData.slotDuration}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 hour</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="3"
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Add any notes..."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-600 text-white py-3 rounded-lg font-semibold hover:bg-teal-700 transition-colors disabled:bg-gray-400"
              >
                {loading ? 'Creating...' : 'Create Schedule'}
              </button>
            </form>
          </div>

          {/* Schedules List */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">My Schedules</h2>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {schedules.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No schedules created yet</p>
              ) : (
                schedules.map((schedule) => (
                  <div key={schedule._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-900">{formatDate(schedule.date)}</h3>
                      <span className="text-xs bg-teal-100 text-teal-800 px-2 py-1 rounded">{schedule.dayOfWeek}</span>
                    </div>
                    
                    <div className="space-y-2 text-sm text-gray-600">
                      {schedule.timeSlots.map((slot, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>Time Slot:</span>
                          <span className="font-medium">{slot.startTime} - {slot.endTime}</span>
                        </div>
                      ))}
                      <div className="flex justify-between">
                        <span>Available Slots:</span>
                        <span className="font-medium">
                          {schedule.timeSlots[0]?.slots?.filter(s => !s.isBooked).length || 0}
                        </span>
                      </div>
                    </div>
                    
                    {schedule.notes && (
                      <p className="text-xs text-gray-500 mt-3 italic">{schedule.notes}</p>
                    )}
                  </div>
                ))
              )}
            </div>

            <button
              onClick={fetchSchedules}
              className="w-full mt-4 bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Refresh Schedules
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
