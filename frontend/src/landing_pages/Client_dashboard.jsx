import React, { useState, useEffect } from "react";
import { CalendarDays, User, ClipboardList, LogOut, X } from "lucide-react";
import ClientProfile from "../components/clientsProfileForm";
import { FaHome, FaMapMarkerAlt, FaPhone, FaUserTie, FaHourglass } from "react-icons/fa";
import axios from "axios";
import AppointmentsListForClient from "../data_retrieval/AppointmentList_for_client";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const ClientDashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [staffList, setStaffList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    service_id: "",
    appointment_date: "",
    appointment_time: "",
    location: "",
    message: ""
  });
  const [services, setServices] = useState([]);

  const fetchStaff = async () => {
    try {
      const res = await axios.get(`${API}/staff`);
      setStaffList(res.data);
    } catch (err) {
      console.error("Error fetching staff:", err);
    }
  };

  const fetchServices = async () => {
    try {
      const res = await axios.get(`${API}/services`);
      setServices(res.data);
    } catch (err) {
      console.error("Error fetching services:", err);
    }
  };

  useEffect(() => {
    if (activeTab === "dashboard") {
      fetchStaff();
      fetchServices();
    }
  }, [activeTab]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

const handleBookAppointment = async () => {
  if (!form.appointment_date || !form.appointment_time || !form.message || !form.location) {
    alert("Please fill all fields.");
    return;
  }

  if (!selectedStaff) { 
    alert("No staff selected");
    return;
  }

  const loggedInUser = JSON.parse(localStorage.getItem("user"));
  if (!loggedInUser || loggedInUser.role !== "client") {
    alert("You must be logged in as a client to book an appointment.");
    return;
  }

  const service = services.find(s => s.service_name === selectedStaff.specialty);
  if (!service || !service.service_id) {
    alert("Service not found for this staff. Please contact admin.");
    return;
  }

  try {
    console.log("Submitting appointment:", {
      client_id: loggedInUser.user_id, 
      staff_id: selectedStaff.staff_id,
      service_id: service.service_id,
      appointment_date: form.appointment_date,
      appointment_time: form.appointment_time,
      location: form.location,
      message: form.message,
      status: "scheduled"
    });

    await axios.post(`${API}/appointments`, {
      client_id: loggedInUser.user_id,
      staff_id: selectedStaff.staff_id,
      service_id: service.service_id,
      appointment_date: form.appointment_date,
      appointment_time: form.appointment_time,
      location: form.location,
      message: form.message,
      status: "scheduled"
    });

    alert("Appointment booked successfully!");
    setShowAppointmentModal(false);
    setSelectedStaff(null);
    setForm({ service_id: "", appointment_date: "", appointment_time: "", location:"" ,  message: "" });
  } catch (err) {
    console.error("Error booking appointment:", err.response?.data || err);
    alert(err.response?.data?.error || "Failed to book appointment");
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
      {/* ===== Sidebar ===== */}
      <aside className="w-64 bg-gray-800 p-6 flex flex-col justify-between sticky top-0 h-screen">
        <div>
          <h1 className="text-2xl font-bold mb-10">
            Client<span className="text-blue-500">Panel</span>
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
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "profile" ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <User size={20} /> My Profile
            </button>
            <button
              onClick={() => setActiveTab("appointments")}
              className={`flex items-center gap-3 w-full p-2 rounded-lg ${
                activeTab === "appointments"
                  ? "bg-blue-600"
                  : "hover:bg-gray-700"
              }`}
            >
              <CalendarDays size={20} /> My Appointments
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
            <h2 className="text-3xl font-bold mb-6">Welcome Back!</h2>

            <h3 className="text-2xl font-bold mb-4"> Staffs</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {staffList.length > 0 ? (
                  staffList.map((staff) => {
                    const staffService = services.find(
                      (s) => s.service_name.toLowerCase() === staff.specialty.toLowerCase()
                    );

                    return (
                      <div
                        key={staff.staff_id}
                        className="bg-gray-800 rounded-xl shadow-lg p-6 flex flex-col items-center text-center hover:scale-105 transition transform cursor-pointer"
                        onClick={() => setSelectedStaff(staff)}
                      >
                        <img
                          src={
                            staff.profile_picture
                              ? `http://localhost:5000/uploads/${staff.profile_picture}`
                              : "https://via.placeholder.com/150"
                          }
                          alt={staff.full_name}
                          className="w-32 h-32 rounded-full object-cover border-4 border-blue-600 mb-4"
                        />
                        <h4 className="text-xl font-semibold">{staff.full_name}</h4>
                        <p className="text-blue-400 flex gap-x-2 justify-center items-center">
                          <FaUserTie /> {staff.specialty}
                        </p>

                        {staffService && (
                          <p className="text-green-400 font-semibold mt-1">
                            💲 {staffService.price.toLocaleString()}
                          </p>
                        )}
                        {staffService && (
                          <p className="text-green-400 font-semibold mt-1 flex  gap-x-2">
                            <FaHourglass className="mt-1"/> {staffService.duration.toLocaleString()} <p>hours</p>
                          </p>
                        )}

                        <p className="text-blue-400 flex justify-center gap-x-2">
                          <FaPhone /> {staff.contact_number}
                        </p>
                        <p className="text-blue-400 flex gap-x-2 justify-center">
                          <FaMapMarkerAlt /> {staff.address}
                        </p>

                        <span
                          className={`mt-2 px-3 py-1 rounded-full text-xs font-medium ${
                            staff.available
                              ? "bg-green-600 text-white"
                              : "bg-red-600 text-white"
                          }`}
                        >
                          {staff.available ? "Available" : "Unavailable"}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-400">No staff profiles found.</p>
                )}
              </div>

          </div>
        )}

        {activeTab === "profile" && <ClientProfile />}
      </main>

      {selectedStaff && (
        <div className="fixed inset-0 bg-black/90 bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-lg relative">
            <button
              onClick={() => setSelectedStaff(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>

            <div className="flex flex-col items-center text-center">
              <img
                src={
                  selectedStaff.profile_picture
                    ? `http://localhost:5000/uploads/${selectedStaff.profile_picture}`
                    : "https://via.placeholder.com/150"
                }
                alt={selectedStaff.full_name}
                className="w-32 h-32 rounded-full object-cover border-4 border-blue-600 mb-4"
              />
              
              <h4 className="text-2xl font-bold mb-2">
                {selectedStaff.full_name}
              </h4>
              <p className="text-blue-400 flex gap-x-2"><p className="text-blue-50">Service:</p> {selectedStaff.specialty}</p>
              <p className="text-gray-300 mt-2 text-sm">
                📞 {selectedStaff.contact_number || "N/A"}
              </p>
              <p className="text-gray-300 text-sm">
                📍 {selectedStaff.address || "N/A"}
              </p>
               <span
                className={`mt-4 px-4 py-2 rounded-full text-sm font-medium ${
                  selectedStaff.available
                    ? "bg-green-600 text-white"
                    : "bg-red-600 text-white"
                }`}
              >
                {selectedStaff.available ? "Available" : "Unavailable"}
              </span>
              <p className="text-gray-400 mt-4">
                {selectedStaff.description || "No description available."}
              </p>
              <button
                onClick={() => setShowAppointmentModal(true)}
                className="bg-indigo-700 hover:bg-indigo-600 mt-4 px-6 py-2 rounded-lg font-medium"
              >
                Book
              </button>
            </div>
          </div>
        </div>
      )}

        {showAppointmentModal && selectedStaff && (
          <div className="fixed inset-0 bg-black/90 bg-opacity-70 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-lg relative">
              <button
                onClick={() => setShowAppointmentModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={24} />
              </button>

              <h3 className="text-2xl font-bold mb-6 text-center text-blue-400">
                Book Appointment with {selectedStaff.full_name}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block mb-1">Service</label>
                  <input
                    type="text"
                    value={selectedStaff.specialty}
                    disabled
                    className="w-full p-2 rounded bg-gray-900 border text-white cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block mb-1">Message</label>
                  <input
                    type="text"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    className="w-full p-2 rounded bg-gray-900 border text-white"
                  />
                </div>

                <div>
                </div>
                <div>

                  <label className="block mb-1">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    className="w-full p-2 rounded bg-gray-900 border text-white"
                  />
                </div>
                  <label className="block mb-1">Date</label>
                 <input
                    type="date"
                    name="appointment_date"
                    value={form.appointment_date}
                    onChange={handleChange}
                    className="w-full p-2 rounded bg-gray-900 border text-white"
                  />
                </div>

                <div>
                  <label className="block mb-1">Time</label>
                  <input
                    type="time"
                    name="appointment_time"
                    value={form.appointment_time}
                    onChange={handleChange}
                    className="w-full p-2 rounded bg-gray-900 border text-white"
                  />

                <button
                  onClick={handleBookAppointment}
                  className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded-lg mt-4"
                >
                  Confirm Appointment
                </button>
              </div>
            </div>
          </div>
        )}
        
           {activeTab === "appointments" && <AppointmentsListForClient />}
           {showLogoutModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-xl shadow-xl w-full max-w-sm text-center">
            <h3 className="text-2xl font-bold mb-4 text-white">Confirm Logout</h3>
            <p className="text-gray-300 mb-6">Are you sure you want to logout?</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white"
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

export default ClientDashboard;
