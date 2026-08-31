import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function EmployeeDashboard() {
  const [attendance, setAttendance] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/attendance/my-logs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAttendance(res.data);
      
      const today = new Date().toISOString().split('T')[0];
      const current = res.data.find(item => item.date === today);
      setTodayRecord(current || null);
    } catch (err) {
      console.error('Error fetching logs', err);
    }
  };

  useEffect(() => { fetchAttendance(); }, []);

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/attendance/check-in', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    } finally { setLoading(false); }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5000/api/attendance/check-out', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Employee Portal</h1>
            <p className="text-sm text-gray-500">Track working hours and daily activity</p>
          </div>
          <div className="space-x-3">
            <button
              onClick={handleCheckIn}
              disabled={loading || !!todayRecord?.checkIn}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium rounded-lg shadow-sm transition"
            >
              Check In
            </button>
            <button
              onClick={handleCheckOut}
              disabled={loading || !todayRecord?.checkIn || !!todayRecord?.checkOut}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-medium rounded-lg shadow-sm transition"
            >
              Check Out
            </button>
          </div>
        </header>

        <main className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800">Attendance History</h2>
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Check In</th>
                <th className="p-4">Check Out</th>
                <th className="p-4">Working Hours</th>
                <th className="p-4">Status</th>
                <th className="p-4">Leave Deducted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {attendance.map((log) => (
                <tr key={log._id} className="hover:bg-gray-50/50">
                  <td className="p-4 font-medium text-gray-900">{log.date}</td>
                  <td className="p-4 text-gray-600">{log.checkIn ? new Date(log.checkIn).toLocaleTimeString() : '--'}</td>
                  <td className="p-4 text-gray-600">{log.checkOut ? new Date(log.checkOut).toLocaleTimeString() : '--'}</td>
                  <td className="p-4 text-gray-600">{log.workingHours} hrs</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      log.status === 'Present' ? 'bg-emerald-100 text-emerald-800' :
                      log.status === 'Half-Day' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">{log.leaveDeduction} day(s)</td>
                </tr>
              ))}
            </tbody>
          </table>
        </main>
      </div>
    </div>
  );
}
