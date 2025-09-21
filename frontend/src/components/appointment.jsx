import React, { useEffect, useState } from "react";
import axios from "axios";
import { CalendarDays, Clock, User, Briefcase } from "lucide-react";

const API = "http://localhost:5000/api";

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState(null); // Staff for booking
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState(""); // "success" or "error"

  // ===== Show modal with delay =====
  const showModal = (message, type = "success") => {
    setModalMessage(message);
    setModalType(type);
    setTimeout(() => {
      setModalMessage("");
      setModalType("");
    }, 2000); // 2 seconds delay
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get(`${API}/appointments`);
      setAppointments(res.data);
    } catch (err) {
      console.error("Error fetching appointments:", err);
    }
  };

  const handleBook = async () => {
    if (!selectedStaff || !appointmentDate || !appointmentTime)
      return showModal("Please select date and time", "error");

    const loggedInUser = JSON.parse(localStorage.getItem("user"));
    if (!loggedInUser || loggedInUser.role !== "client") {
      return showModal("You must be logged in as a client to book an appointment", "error");
    }

    // Validate date format client-side
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      return showModal("Invalid date format. Use YYYY-MM-DD", "error");
    }

    try {
      await axios.post(`${API}/appointments`, {
        client_id: loggedInUser.user_id,
        staff_id: selectedStaff.staff_id,
        service_id: selectedStaff.service_id,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
      });

      showModal("Appointment booked successfully!", "success");

      setSelectedStaff(null);
      setAppointmentDate("");
      setAppointmentTime("");
      fetchAppointments();
    } catch (err) {
      console.error(err);
      showModal(err.response?.data?.error || "Failed to book appointment", "error");
    }
  };

  const today = new Date();
  const upcoming = appointments.filter(
    (a) => new Date(a.appointment_date) >= today
  );
  const past = appointments.filter(
    (a) => new Date(a.appointment_date) < today
  );

  return (
    <div className="p-6 text-white">
      <h2 className="text-3xl font-bold mb-6">My Appointments</h2>

      {/* Success/Error Modal */}
      {modalMessage && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 p-4 rounded shadow-lg text-center font-semibold ${
            modalType === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
          }`}
        >
          {modalMessage}
        </div>
      )}

      {/* Upcoming */}
      <div className="mb-10">
        <h3 className="text-2xl font-semibold mb-4 text-blue-400 flex items-center gap-2">
          <CalendarDays /> Upcoming Appointments
        </h3>
        {upcoming.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcoming.map((appt) => (
              <div
                key={appt.appointment_id}
                className="bg-gray-800 p-6 rounded-xl shadow-lg hover:scale-105 transition transform"
              >
                <h4 className="text-xl font-bold mb-2">{appt.service_name}</h4>
                <p className="text-gray-300 flex items-center gap-2">
                  <Clock size={16} /> {appt.appointment_date} at {appt.appointment_time}
                </p>
                <p className="text-gray-300 flex items-center gap-2 mt-2">
                  <User size={16} /> Staff: {appt.staff_name} ({appt.staff_specialty})
                </p>
                <span
                  className={`mt-3 inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    appt.status === "scheduled"
                      ? "bg-green-600"
                      : appt.status === "rescheduled"
                      ? "bg-yellow-600"
                      : "bg-gray-600"
                  }`}
                >
                  {appt.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No upcoming appointments.</p>
        )}
      </div>

      {/* Past */}
      <div>
        <h3 className="text-2xl font-semibold mb-4 text-purple-400 flex items-center gap-2">
          <Briefcase /> Past Appointments
        </h3>
        {past.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {past.map((appt) => (
              <div
                key={appt.appointment_id}
                className="bg-gray-800 p-6 rounded-xl shadow-lg"
              >
                <h4 className="text-xl font-bold mb-2">{appt.service_name}</h4>
                <p className="text-gray-300 flex items-center gap-2">
                  <Clock size={16} /> {appt.appointment_date} at {appt.appointment_time}
                </p>
                <p className="text-gray-300 flex items-center gap-2 mt-2">
                  <User size={16} /> Staff: {appt.staff_name} ({appt.staff_specialty})
                </p>
                <span
                  className={`mt-3 inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    appt.status === "completed" ? "bg-blue-600" : "bg-red-600"
                  }`}
                >
                  {appt.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No past appointments.</p>
        )}
      </div>

      {/* Booking Modal */}
      {selectedStaff && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-800/80 p-6 rounded-xl shadow-xl w-full max-w-md relative">
            <button
              onClick={() => setSelectedStaff(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              ✖
            </button>
            <h3 className="text-2xl font-bold mb-4">
              Book Appointment with {selectedStaff.full_name}
            </h3>
            <p className="text-gray-300 mb-2">
              Service: {selectedStaff.specialty} {/* Auto-filled */}
            </p>
            <input
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="w-full mb-3 p-2 rounded bg-gray-700 text-white"
            />
            <input
              type="time"
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              className="w-full mb-3 p-2 rounded bg-gray-700 text-white"
            />
            <button
              onClick={handleBook}
              className="w-full bg-blue-600 py-2 rounded hover:bg-blue-700 transition"
            >
              Book Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
