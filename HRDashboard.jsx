import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function HRDashboard() {
  const [allLogs, setAllLogs] = useState([]);

  useEffect(() => {
    const fetchAllLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/hr/attendance', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAllLogs(res.data);
      } catch (err) {
        console.error('Failed to load logs', err);
      }
    };
    fetchAllLogs();
  }, []);

  const totalEmployees = new Set(allLogs.map(l => l.userId?._id)).size;
  const totalDeductions = allLogs.reduce((acc, curr) => acc + (curr.leaveDeduction || 0), 0);

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h1 className="text-2xl font-bold text-gray-800">HR Administrative Dashboard</h1>
          <p className="text-sm text-gray-500">Monitor company-wide employee attendance and automated deductions</p>
        </header>

        {/* Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <span className="text-xs font-semibold text-gray-400 uppercase">Active Workforce</span>
            <p className="text-3xl font-extrabold text-gray-900 mt-2">{totalEmployees}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <span className="text-xs font-semibold text-gray-400 uppercase">Total Logs Recorded</span>
            <p className="text-3xl font-extrabold text-indigo-600 mt-2">{allLogs.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <span className="text-xs font-semibold text-gray-400 uppercase">Total Leave Deductions</span>
            <p className="text-3xl font-extrabold text-rose-600 mt-2">{totalDeductions} Days</p>
          </div>
        </div>

        {/* System Logs Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800">Company Logs</h2>
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase">
              <tr>
                <th className="p-4">Employee</th>
                <th className="p-4">Date</th>
                <th className="p-4">In / Out</th>
                <th className="p-4">Hours</th>
                <th className="p-4">Status</th>
                <th className="p-4">Deduction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {allLogs.map((log) => (
                <tr key={log._id} className="hover:bg-gray-50/50">
                  <td className="p-4 font-medium text-gray-900">
                    {log.userId?.name || 'Unknown'}
                    <span className="block text-xs text-gray-400">{log.userId?.email}</span>
                  </td>
                  <td className="p-4 text-gray-600">{log.date}</td>
                  <td className="p-4 text-gray-600 text-xs">
                    {log.checkIn ? new Date(log.checkIn).toLocaleTimeString() : '--'} - {log.checkOut ? new Date(log.checkOut).toLocaleTimeString() : '--'}
                  </td>
                  <td className="p-4 text-gray-600 font-mono">{log.workingHours}h</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      log.status === 'Present' ? 'bg-emerald-100 text-emerald-800' :
                      log.status === 'Half-Day' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="p-4 text-rose-600 font-semibold">-{log.leaveDeduction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
