'use client'

import { FaHeartbeat, FaUsers, FaChartLine, FaCalendarCheck } from 'react-icons/fa'

export default function DashboardPage() {
  const stats = [
    {
      title: 'Total Pasien Hari Ini',
      value: '124',
      icon: FaUsers,
      color: 'bg-blue-500',
      change: '+12% dari kemarin'
    },
    {
      title: 'ECG Diproses',
      value: '89',
      icon: FaHeartbeat,
      color: 'bg-green-500',
      change: '+8% dari minggu lalu'
    },
    {
      title: 'Transaksi Berhasil',
      value: '45',
      icon: FaChartLine,
      color: 'bg-purple-500',
      change: '+23% dari bulan lalu'
    },
    {
      title: 'Appointment',
      value: '67',
      icon: FaCalendarCheck,
      color: 'bg-orange-500',
      change: '+5% dari kemarin'
    }
  ]

  const recentActivities = [
    { id: 1, action: 'ECG Analysis', patient: 'Budi Santoso', time: '10:30 AM', status: 'Completed' },
    { id: 2, action: 'New Registration', patient: 'Siti Rahayu', time: '09:15 AM', status: 'Pending' },
    { id: 3, action: 'Transaction', patient: 'Ahmad Fauzi', time: '08:45 AM', status: 'Completed' },
    { id: 4, action: 'ECG Analysis', patient: 'Maya Sari', time: '08:00 AM', status: 'In Progress' },
  ]

  return (
    <div className="p-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white mb-8 shadow-lg">
        <h1 className="text-2xl font-bold mb-2">Selamat Datang, Dr. Failasuf!</h1>
        <p className="text-blue-100">Semua sistem berjalan dengan baik. Anda memiliki 5 tugas yang perlu diselesaikan hari ini.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-green-600 text-xs mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activities */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Aktivitas Terbaru</h2>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-4 p-3 hover:bg-blue-50 rounded-lg transition-colors duration-200">
                <div className={`w-2 h-2 rounded-full ${
                  activity.status === 'Completed' ? 'bg-green-500' : 
                  activity.status === 'Pending' ? 'bg-yellow-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.patient}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{activity.time}</p>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                    activity.status === 'Completed' ? 'bg-green-100 text-green-800' : 
                    activity.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {activity.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Aksi Cepat</h2>
          <div className="grid grid-cols-2 gap-4">
            <button className="p-4 border-2 border-dashed border-blue-200 rounded-xl text-blue-600 hover:bg-blue-50 transition-colors duration-200 flex flex-col items-center justify-center">
              <FaHeartbeat className="w-8 h-8 mb-2" />
              <span className="font-medium">Analisis ECG</span>
            </button>
            <button className="p-4 border-2 border-dashed border-blue-200 rounded-xl text-blue-600 hover:bg-blue-50 transition-colors duration-200 flex flex-col items-center justify-center">
              <FaUsers className="w-8 h-8 mb-2" />
              <span className="font-medium">Pasien Baru</span>
            </button>
            <button className="p-4 border-2 border-dashed border-blue-200 rounded-xl text-blue-600 hover:bg-blue-50 transition-colors duration-200 flex flex-col items-center justify-center">
              <FaChartLine className="w-8 h-8 mb-2" />
              <span className="font-medium">Laporan</span>
            </button>
            <button className="p-4 border-2 border-dashed border-blue-200 rounded-xl text-blue-600 hover:bg-blue-50 transition-colors duration-200 flex flex-col items-center justify-center">
              <FaCalendarCheck className="w-8 h-8 mb-2" />
              <span className="font-medium">Jadwal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}