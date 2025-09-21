import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

const AppointmentsList = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem("token"); // if needed
        const res = await axios.get(`${API}/admin/appointments`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setAppointments(res.data);
        setFilteredAppointments(res.data);
      } catch (err) {
        console.error("Error fetching appointments:", err);
        setError("Failed to load appointments.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  useEffect(() => {
    if (!search) {
      setFilteredAppointments(appointments);
      return;
    }
    const query = search.toLowerCase();
    const filtered = appointments.filter((appt) => {
      return (
        appt.client_name?.toLowerCase().includes(query) ||
        appt.staff_name?.toLowerCase().includes(query) ||
        appt.service_name?.toLowerCase().includes(query) ||
        appt.status?.toLowerCase().includes(query)
      );
    });
    setFilteredAppointments(filtered);
  }, [search, appointments]);

  if (loading) return <p className="text-white">Loading appointments...</p>;
  if (error) return <p className="text-red-400">{error}</p>;

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <h2 className="text-3xl font-bold mb-6 text-blue-400">All Appointments</h2>

      {/* Search bar */}
      <div className="mb-4 flex justify-end">
        <input
          type="text"
          placeholder="Search by client, staff, service, status"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 rounded-lg border border-gray-400 bg-gray-800 text-white w-1/3"
        />
      </div>

      {filteredAppointments.length === 0 ? (
        <p className="text-gray-400">No appointments found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-gray-800 rounded-lg overflow-hidden">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">#</th>
                <th className="px-4 py-2 text-left">Client</th>
                <th className="px-4 py-2 text-left">Staff</th>
                <th className="px-4 py-2 text-left">Service</th>
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">Time</th>
                <th className="px-4 py-2 text-left">Message</th>
                <th className="px-4 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appt, index) => (
                <tr
                  key={appt.appointment_id}
                  className={index % 2 === 0 ? "bg-gray-800" : "bg-gray-700"}
                >
                  <td className="px-4 py-2">{index + 1}</td>

                  {/* Client with profile picture */}
                  <td className="px-4 py-2 flex items-center space-x-2">
                    {appt.client_picture ? (
                      <img
                        src={`http://localhost:5000/uploads/${appt.client_picture}`}
                        alt={appt.client_name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs">
                        N/A
                      </div>
                    )}
                    <span>{appt.client_name || "N/A"}</span>
                  </td>

                  <td className="px-4 py-2">{appt.staff_name || "N/A"}</td>
                  <td className="px-4 py-2">{appt.service_name || "N/A"}</td>
                  <td className="px-4 py-2">{appt.appointment_date || "N/A"}</td>
                  <td className="px-4 py-2">{appt.appointment_time || "N/A"}</td>
                  <td className="px-4 py-2">{appt.message || "N/A"}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded-full text-sm font-medium ${
                        appt.status === "scheduled"
                          ? "bg-blue-600 text-white"
                          : appt.status === "completed"
                          ? "bg-green-600 text-white"
                          : "bg-red-600 text-white"
                      }`}
                    >
                      {appt.status || "N/A"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AppointmentsList;
