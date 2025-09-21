import React, { useEffect, useState } from "react";
import axios from "axios";
import { X } from "lucide-react";

const API = "http://localhost:5000/api";

const AppointmentCard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [confirmationAction, setConfirmationAction] = useState(null); // "accept" or "reject"
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem("token"); // make sure token exists
        const res = await axios.get(`${API}/appointments`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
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

  // Update status
  const handleStatusUpdate = async (appointmentId, action) => {
    const newStatus = action === "accept" ? "completed" : "canceled";
    try {
      await axios.put(`${API}/appointments/${appointmentId}`, { status: newStatus });
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.appointment_id === appointmentId ? { ...appt, status: newStatus } : appt
        )
      );
      setSelectedAppointment(null);
      setConfirmationAction(null);
      setSuccessMessage(action === "accept" ? "Appointment accepted!" : "Appointment rejected!");
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Error updating status:", err.response?.data || err);
      alert(err.response?.data?.error || "Failed to update status");
    }
  };

  if (loading) return <p className="text-white">Loading appointments...</p>;
  if (error) return <p className="text-red-400">{error}</p>;

  return (
    <div className="p-6 bg-gray-900 text-white min-h-screen mr-45">
      <h2 className="text-3xl font-bold mb-6 text-blue-400">My Appointments</h2>

      {appointments.length === 0 ? (
        <p className="text-gray-400">No appointments found.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map((appt) => (
            <div
              key={appt.appointment_id}
              className="bg-gray-800 rounded-xl shadow-lg p-5 flex flex-col space-y-4 hover:scale-105 transition-transform cursor-pointer"
              onClick={() => setSelectedAppointment(appt)}
            >
              <div className="flex items-center space-x-3">
                {appt.client_picture ? (
                  <img
                    src={`http://localhost:5000/uploads/${appt.client_picture}`}
                    alt={appt.client_name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-blue-400"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-600 flex items-center justify-center text-xs">
                    N/A
                  </div>
                )}
                <div>
                  <p className="font-semibold text-lg">{appt.client_name}</p>
                </div>
              </div>

              <div>
                <p className="text-gray-400 text-sm">Service</p>
                <p className="font-medium">{appt.service_name}</p>
              </div>

              <div>
                <p className="text-gray-400 text-sm">Staff</p>
                <p className="font-medium">{appt.staff_name}</p>
              </div>

              <div>
                <p className="text-gray-400 text-sm">Location</p>
                <p className="font-medium">{appt.location}</p>
              </div>

              <div className="flex justify-between text-gray-300 text-sm">
                <div>
                  <p className="text-gray-400 text-xs">Date</p>
                  <p>{appt.appointment_date}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Time</p>
                  <p>{appt.appointment_time}</p>
                </div>
              </div>

              <div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    appt.status === "scheduled"
                      ? "bg-blue-600 text-white"
                      : appt.status === "completed"
                      ? "bg-green-600 text-white"
                      : appt.status === "canceled"
                      ? "bg-red-600 text-white"
                      : "bg-gray-500 text-white"
                  }`}
                >
                  {appt.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Appointment Details Modal */}
      {selectedAppointment && !confirmationAction && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-lg relative">
            <button
              onClick={() => setSelectedAppointment(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>

            <h3 className="text-2xl font-bold mb-4 text-blue-400 text-center">
              Appointment Details
            </h3>

            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                {selectedAppointment.client_picture ? (
                  <img
                    src={`http://localhost:5000/uploads/${selectedAppointment.client_picture}`}
                    alt={selectedAppointment.client_name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-blue-400"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-gray-600 flex items-center justify-center text-xs text-gray-300">
                    N/A
                  </div>
                )}
                <div className="flex flex-col space-y-1">
                  <p className="text-white font-semibold text-lg">{selectedAppointment.client_name}</p>
                  <p className="text-gray-400 text-sm">Staff: {selectedAppointment.staff_name}</p>
                  <p className="text-gray-400 text-sm">Service: {selectedAppointment.service_name}</p>
                  <p className="text-gray-400 text-sm">Location: {selectedAppointment.location}</p>
                  <p className="text-gray-400 text-sm">Date: {selectedAppointment.appointment_date}</p>
                  <p className="text-gray-400 text-sm">Time: {selectedAppointment.appointment_time}</p>
                  <p className="text-gray-400 text-sm">Message: {selectedAppointment.message || "No message"}</p>
                </div>
              </div>

              <div className="flex justify-center space-x-4 mt-4">
                <button
                  onClick={() => setConfirmationAction("accept")}
                  className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-semibold shadow-md transition"
                >
                  Accept
                </button>
                <button
                  onClick={() => setConfirmationAction("reject")}
                  className="bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-lg font-semibold shadow-md transition"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {selectedAppointment && confirmationAction && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-xl shadow-xl w-full max-w-md relative text-center">
            <h3 className="text-xl font-bold mb-4 text-white">
              {confirmationAction === "accept" ? "Accept Appointment" : "Reject Appointment"}
            </h3>
            <p className="text-gray-300 mb-6">
              Are you sure you want to {confirmationAction} this appointment?
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => handleStatusUpdate(selectedAppointment.appointment_id, confirmationAction)}
                className={`${
                  confirmationAction === "accept" ? "bg-green-600 hover:bg-green-500" : "bg-red-600 hover:bg-red-500"
                } text-white px-6 py-2 rounded-lg font-semibold shadow-md transition`}
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmationAction(null)}
                className="bg-gray-600 hover:bg-gray-500 text-white px-6 py-2 rounded-lg font-semibold shadow-md transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-xl shadow-xl w-full max-w-sm text-center">
            <h3 className="text-lg font-bold text-green-500 mb-4">{successMessage}</h3>
            <button
              onClick={() => setShowSuccessModal(false)}
              className="bg-blue-500 hover:bg-blue-400 text-white px-6 py-2 rounded-lg font-semibold shadow-md transition"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
