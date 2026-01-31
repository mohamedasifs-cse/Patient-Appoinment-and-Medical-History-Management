import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function Dashboard() {
  const { user, logout } = useAuth()

  const getRoleBadge = () => {
    const colors = {
      patient: 'bg-blue-100 text-blue-800',
      doctor: 'bg-green-100 text-green-800',
      admin: 'bg-purple-100 text-purple-800'
    }
    return colors[user?.role] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      <Navbar user={user} onLogout={logout} />
      <div className="hidden">
      {/* Old Navbar - Now using component */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">MedCare Portal</h1>
                <p className="text-xs text-gray-500">Patient & Appointment Management</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">{user?.email}</div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadge()}`}>
                  {user?.role}
                </span>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition duration-150"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full bg-gradient-to-br from-gray-50 to-gray-100 px-8 sm:px-12 lg:px-16 py-6">
        <div className="w-full">
          {user?.role === 'patient' && (
            <div className="max-w-2xl mx-auto">
              {/* Quick Actions - Only Book Appointment and View History */}
              <div className="bg-gradient-to-br from-white to-indigo-50 rounded-lg shadow-md p-8 border border-indigo-200 hover:shadow-lg transition">
                <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent mb-6 text-center">Quick Actions</h3>
                <div className="flex justify-center gap-12">
                  <Link to="/book-appointment" className="flex flex-col items-center">
                    <button className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-teal-500 flex items-center justify-center hover:shadow-lg hover:scale-110 transition transform shadow-md mb-3">
                      <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </button>
                    <span className="text-sm text-gray-700 text-center font-semibold">Book Appointment</span>
                  </Link>

                  <Link to="/view-history" className="flex flex-col items-center">
                    <button className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center hover:shadow-lg hover:scale-110 transition transform shadow-md mb-3">
                      <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </button>
                    <span className="text-sm text-gray-700 text-center font-semibold">View History</span>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {user?.role === 'doctor' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100">
              <div className="bg-teal-500 px-4 py-3 rounded-t-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="ml-3 text-base font-semibold text-white">Today's Appointments</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-600 mb-3">View and manage your scheduled patient appointments for today.</p>
                <button className="w-full bg-teal-50 text-teal-700 py-2 px-3 rounded-lg hover:bg-teal-100 transition text-sm font-medium">
                  View Schedule
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100">
              <div className="bg-indigo-500 px-4 py-3 rounded-t-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="ml-3 text-base font-semibold text-white">Patient Histories</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-600 mb-3">Search and review patient medical history records and treatment plans.</p>
                <button className="w-full bg-indigo-50 text-indigo-700 py-2 px-3 rounded-lg hover:bg-indigo-100 transition text-sm font-medium">
                  Search Patients
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Admin Dashboard */}
        {user?.role === 'admin' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100">
              <div className="bg-purple-500 px-4 py-3 rounded-t-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="ml-3 text-base font-semibold text-white">Users</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-600 mb-3">Manage users, roles and permissions.</p>
                <button className="w-full bg-purple-50 text-purple-700 py-2 px-3 rounded-lg hover:bg-purple-100 transition text-sm font-medium">
                  Manage Users
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100">
              <div className="bg-pink-500 px-4 py-3 rounded-t-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </div>
                  <h3 className="ml-3 text-base font-semibold text-white">Appointments</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-600 mb-3">View and manage all system appointments.</p>
                <button className="w-full bg-pink-50 text-pink-700 py-2 px-3 rounded-lg hover:bg-pink-100 transition text-sm font-medium">
                  View All
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100">
              <div className="bg-orange-500 px-4 py-3 rounded-t-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="ml-3 text-base font-semibold text-white">Settings</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-600 mb-3">Configure system settings and preferences.</p>
                <button className="w-full bg-orange-50 text-orange-700 py-2 px-3 rounded-lg hover:bg-orange-100 transition text-sm font-medium">
                  Open Settings
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
