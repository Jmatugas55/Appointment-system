import React, { useState, useEffect } from "react";
import axios from "axios";
import { CalendarDays, Users, ClipboardList, LogOut } from "lucide-react";
import StaffManagement from "../components/staffManagement";
import AppointmentCard from "../data_retrieval/AppointmentCard";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const StaffDashboard = ({ onLogout, userId }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [appointments, setAppointments] = useState([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) return;
    fetchAppointments();
  }, [userId]);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(`${API}/appointments`);
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API}/appointments/${id}`, { status });
      fetchAppointments();
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

   const handleConfirmLogout = () => {
    localStorage.clear(); 
    setShowLogoutModal(false);
    if (onLogout) onLogout(); 
    navigate('/');

  };

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 p-6 flex flex-col justify-between sticky top-0 h-screen">
        <div>
          <h1 className="text-2xl font-bold mb-10">
            Staff<span className="text-blue-500">Panel</span>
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
              onClick={() => setActiveTab("clients")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "clients" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <Users size={20} /> Appointments
            </button>
            <button
              onClick={() => setActiveTab("Profile")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "Profile" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <Users size={20} /> Profile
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
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold">System Role Access</h3>
                <p className="text-3xl font-bold text-yellow-400">Staff</p>
              </div>
              <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-semibold">Other Stats</h3>
                <p className="text-3xl font-bold text-blue-400">--</p>
              </div>
            </div>

            {/* AppointmentCard below the top cards */}
            <div className="mt-6">
              <AppointmentCard />
            </div>
          </>
        )}

        {activeTab === "clients" && (
          <div className="mt-6">
            <AppointmentCard />
          </div>
        )}

        {activeTab === "Profile" && (
          <div className="mt-6">
            <StaffManagement />
          </div>
        )}
      </main>

      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-xl shadow-xl w-96 text-white">
            <h3 className="text-xl font-bold mb-4">Confirm Logout</h3>
            <p className="mb-6">Are you sure you want to logout?</p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg"
              >
                Cancel
              </button>
               <button
                onClick={handleConfirmLogout} 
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

export default StaffDashboard;
