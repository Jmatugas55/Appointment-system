import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Users,
  CalendarDays,
  ClipboardList,
  LogOut,
  Settings,
  UserCheck,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import UserList from "../data_retrieval/userList";
import StaffProfileList from "../data_retrieval/staffProfileList";
import ClientList from "../data_retrieval/clientsProfile";
import ServiceList from "../data_retrieval/serviceList";
import AppointmentsList from "../data_retrieval/appointmentList";
import { useNavigate } from "react-router-dom";
import StaffProfileListFormAdmin from "../data_retrieval/staffProfileList_for_admin";

const API = "http://localhost:5000/api";

const AdminDashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API}/users`);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const roleCounts = users.reduce((acc, user) => {
    acc[user.role] = (acc[user.role] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(roleCounts).map(([role, count]) => ({
    name: role,
    value: count,
  }));

  const COLORS = ["#3b82f6", "#10b981", "#facc15"];
  
  const handleConfirmLogout = () => {
    localStorage.clear(); 
    setShowLogoutModal(false);
    if (onLogout) onLogout(); 
    navigate('/');

  };

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      <aside className="w-64 bg-gray-800 p-6 flex flex-col justify-between sticky top-0 h-screen">
        <div>
          <h1 className="text-2xl font-bold mb-10">
            Admin<span className="text-blue-500">Panel</span>
          </h1>
          <nav className="space-y-4">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "dashboard" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <ClipboardList size={20} /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "users" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <Users size={20} /> Manage Users
            </button>
            <button
              onClick={() => setActiveTab("staff-profile")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "staff-profile" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <UserCheck size={20} /> Staff Profiles
            </button>
            <button
              onClick={() => setActiveTab("clients-profiles")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "clients-profiles" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <Users size={20} /> Clients Profiles
            </button>
            <button
              onClick={() => setActiveTab("appointments")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "appointments" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <CalendarDays size={20} /> Appointments
            </button>
            <button
              onClick={() => setActiveTab("services")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "services" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <Settings size={20} /> Services
            </button>
          </nav>
        </div>
        <button
          onClick={() => setShowLogoutModal(true)}
          className="flex items-center gap-3 text-red-400 hover:text-red-300 mt-10 cursor-pointer"
        >
          <LogOut size={20} /> Logout
        </button>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === "dashboard" && (
          <div>
            <h2 className="text-3xl font-bold mb-6">Dashboard Overview</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold">Total Users</h3>
                <p className="text-3xl font-bold text-green-400">{users.length}</p>
              </div>
              <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold">System Role Access</h3>
                <p className="text-3xl font-bold text-yellow-400">Admin / Staff / Client</p>
              </div>
              <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold">Other Stats</h3>
                <p className="text-3xl font-bold text-blue-400">--</p>
              </div>
            </div>

            <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-semibold mb-4">User Role Distribution</h3>
              <div className="h-96">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={150}
                      label
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === "users" && <UserList />}
        {activeTab === "staff-profile" && <StaffProfileListFormAdmin />}
        {activeTab === "clients-profiles" && <ClientList />}
        {activeTab === "services" && <ServiceList />}
        {activeTab === "appointments" && <AppointmentsList />}
      </main>

      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-md text-center">
            <h3 className="text-2xl font-bold mb-4 text-blue-400">Confirm Logout</h3>
            <p className="text-gray-300 mb-6">Are you sure you want to log out?</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-6 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg text-white font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout} // ✅ fixed here
                className="px-6 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-white font-semibold transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
