import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

const AppointmentsListForClient = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem("token"); // make sure token exists
        const res = await axios.get(`${API}/client/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        });


        setAppointments(res.data);
      } catch (err) {
        console.error("Error fetching appointments:", err);
        setError("Failed to load appointments.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  if (loading) return <p className="text-white">Loading appointments...</p>;
  if (error) return <p className="text-red-400">{error}</p>;

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <h2 className="text-3xl font-bold mb-6 text-blue-400">My Appointments</h2>

      {appointments.length === 0 ? (
        <p className="text-gray-400">No appointments found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map((appt) => (
            <div
              key={appt.appointment_id}
              className="bg-gray-800 rounded-xl shadow-lg p-6 flex flex-col items-center text-center hover:scale-105 transition transform"
            >
              {/* Staff Profile */}
              <img
                src={
                    appt.staff_picture
                    ? `http://localhost:5000/uploads/${appt.staff_picture}`
                    : "https://via.placeholder.com/150"
                }
                alt={appt.staff_name}
                className="w-24 h-24 rounded-full object-cover border-4 border-blue-600 mb-4"
                />

              <h4 className="text-xl font-semibold">{appt.staff_name}</h4>
              <p className="text-blue-400 mt-1">{appt.service_name}</p>
              <p className="text-gray-300 mt-2 text-sm">{appt.message}</p>

              <div className="mt-4 w-full flex justify-between text-sm text-gray-400">
                <span>📅 {appt.appointment_date}</span>
                <span>⏰ {appt.appointment_time}</span>
              </div>

              <span
                className={`mt-4 px-4 py-2 rounded-full text-sm font-medium ${
                  appt.status === "scheduled"
                    ? "bg-blue-600 text-white"
                    : appt.status === "completed"
                    ? "bg-green-600 text-white"
                    : "bg-red-600 text-white"
                }`}
              >
                {appt.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AppointmentsListForClient;
