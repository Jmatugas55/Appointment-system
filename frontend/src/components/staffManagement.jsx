import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaHome } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const StaffManagement = () => {
  const [form, setForm] = useState({
    specialty: "",
    contact_number: "",
    address: "",
    description: "",
    available: 1,
    profile_picture: null,
  });

  const [staffProfile, setStaffProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [confirmModal, setConfirmModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const navigate = useNavigate();
  const loggedInUser = JSON.parse(localStorage.getItem("user"));

  // Fetch staff profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${API}/staff/user/${loggedInUser.user_id}`);
        if (res.data) {
          setStaffProfile(res.data);
          setForm({
            specialty: res.data.specialty || "",
            contact_number: res.data.contact_number || "",
            address: res.data.address || "",
            description: res.data.description || "",
            available: res.data.available ?? 1,
            profile_picture: null,
          });
        }
      } catch (err) {
        console.log("No profile yet or error:", err.response?.data);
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

    fetchProfile();
    fetchServices();
  }, [loggedInUser.user_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "available" ? Number(value) : value,
    }));
  };

  const handleFileChange = (e) => {
    setForm((prev) => ({
      ...prev,
      profile_picture: e.target.files[0],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setConfirmModal(true);
  };

  const saveProfile = async () => {
    try {
      const fd = new FormData();
      fd.append("specialty", form.specialty);
      fd.append("contact_number", form.contact_number);
      fd.append("address", form.address);
      fd.append("description", form.description);
      fd.append("available", form.available);
      if (form.profile_picture) fd.append("profile_picture", form.profile_picture);
      fd.append("user_id", loggedInUser.user_id);

      if (staffProfile) {
        await axios.put(`${API}/staff/${staffProfile.staff_id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await axios.post(`${API}/staff`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      const res = await axios.get(`${API}/staff/user/${loggedInUser.user_id}`);
      setStaffProfile(res.data);
      setSuccessModal(true);
      setConfirmModal(false);
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Error saving profile");
      setConfirmModal(false);
    }
  };

  return (
    <div className="p-6 w-260">
      <button
        className="cursor-pointer mb-4 flex items-center gap-2 text-blue-500 hover:text-blue-400"
        onClick={() => navigate(-1)}
      >
        <FaHome className="w-6 h-6" /> Back
      </button>

      <h2 className="text-2xl font-bold mb-4 text-white">My Staff Profile</h2>

      <form
        onSubmit={handleSubmit}
        className="mb-6 space-y-2 bg-gray-800 p-4 rounded-xl shadow-md"
        encType="multipart/form-data"
      >
        <div className="flex flex-col items-center">
          {staffProfile?.profile_picture && (
            <img
              src={`http://localhost:5000/uploads/${staffProfile.profile_picture}`}
              alt="Profile"
              className="w-32 h-32 object-cover rounded-full mb-3 border-4 border-blue-500"
            />
          )}
          <input
            type="file"
            name="profile_picture"
            accept="image/*"
            onChange={handleFileChange}
            className="text-white bg-blue-600 w-22 rounded-2xl"
          />
        </div>

        <label className="block text-white mb-1">Specialty</label>
        <select
          name="specialty"
          value={form.specialty}
          onChange={handleChange}
          required
          className="p-2 border rounded w-full bg-gray-900 text-white"
        >
          <option value="">-- Select a Service --</option>
          {services.map((service) => (
            <option key={service.service_id} value={service.service_name}>
              {service.service_name}
            </option>
          ))}
        </select>

        <label className="block text-white mb-1">Contact Number</label>
        <input
          type="text"
          name="contact_number"
          placeholder="Contact Number"
          value={form.contact_number}
          onChange={handleChange}
          className="p-2 border rounded w-full bg-gray-900 text-white"
        />

        <label className="block text-white mb-1">Address</label>
        <input
          type="text"
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={handleChange}
          className="p-2 border rounded w-full bg-gray-900 text-white"
        />

        <label className="block text-white mb-1">Description</label>
        <input
          type="text"
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          className="p-2 border rounded w-full bg-gray-900 text-white"
        />

        <label className="block text-white mb-1">Status</label>
        <select
          name="available"
          value={form.available}
          onChange={handleChange}
          className="p-2 border rounded w-full bg-gray-900 text-white"
        >
          <option value={1}>Available</option>
          <option value={0}>Not Available</option>
        </select>

        <button
          type="submit"
          className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded w-full"
        >
          {staffProfile ? "Update Profile" : "Create Profile"}
        </button>
      </form>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-xl w-full max-w-sm shadow-lg text-center">
            <h3 className="text-lg font-bold mb-4">
              {staffProfile ? "Confirm update your profile?" : "Confirm create profile?"}
            </h3>
            <div className="flex justify-center gap-3">
              <button
                onClick={saveProfile}
                className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-500"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmModal(false)}
                className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {successModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-xl w-full max-w-sm shadow-xl text-center">
            <h3 className="text-lg font-bold mb-4">Profile updated successfully!</h3>
            <button
              onClick={() => setSuccessModal(false)}
              className="px-4 py-2 bg-green-600 rounded hover:bg-green-500"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffManagement;
