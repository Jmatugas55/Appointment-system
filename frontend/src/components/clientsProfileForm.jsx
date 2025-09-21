import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaHome, FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const ClientProfile = () => {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    contact_number: "",
    address: "",
    date_of_birth: "",
    gender: "male",
    profile_picture: null,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [clientProfile, setClientProfile] = useState(null);
  const [confirmModal, setConfirmModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const navigate = useNavigate();
  const loggedInUser = JSON.parse(localStorage.getItem("user"));

  const fetchProfile = async () => {
    if (!loggedInUser?.user_id) return;

    try {
      const res = await axios.get(`${API}/clients/user/${loggedInUser.user_id}`);
      if (res.data) {
        setClientProfile(res.data);
        setForm({
          full_name: res.data.full_name || "",
          email: res.data.email || "",
          password: res.data.password || "",
          contact_number: res.data.contact_number || "",
          address: res.data.address || "",
          date_of_birth: res.data.date_of_birth?.split("T")[0] || "",
          gender: res.data.gender || "male",
          profile_picture: null,
        });
      }
    } catch (err) {
      console.log("No profile yet or error:", err.response?.data);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [loggedInUser?.user_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setForm((prev) => ({ ...prev, profile_picture: e.target.files[0] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setConfirmModal(true);
  };

  const saveProfile = async () => {
    try {
      const fd = new FormData();
      fd.append("full_name", form.full_name);
      fd.append("email", form.email);
      fd.append("password", form.password);
      fd.append("contact_number", form.contact_number);
      fd.append("address", form.address);
      fd.append("date_of_birth", form.date_of_birth);
      fd.append("gender", form.gender);
      if (form.profile_picture) fd.append("profile_picture", form.profile_picture);
      fd.append("user_id", loggedInUser.user_id);

      if (clientProfile) {
        await axios.put(`${API}/clients/${clientProfile.client_id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await axios.post(`${API}/clients`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      const res = await axios.get(`${API}/clients/user/${loggedInUser.user_id}`);
      setClientProfile(res.data);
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

      <h2 className="text-2xl font-bold mb-4 text-white">My Client Profile</h2>

      <form
        onSubmit={handleSubmit}
        className="mb-6 space-y-4 bg-gray-800 p-4 rounded-xl shadow-md"
        encType="multipart/form-data"
      >
        <div className="flex flex-col items-center">
          {clientProfile?.profile_picture && (
            <img
              src={`http://localhost:5000/uploads/${clientProfile.profile_picture}`}
              alt="Profile"
              className="w-32 h-32 object-cover rounded-full mb-3 border-4 border-blue-500"
            />
          )}
          <label className="block text-white mb-1">Select Picture</label>
          <input
            type="file"
            name="profile_picture"
            accept="image/*"
            onChange={handleFileChange}
            className="text-white bg-blue-500 rounded-2xl w-22 cursor-pointer"
          />
        </div>

        <label className="block text-white mb-1">Full Name</label>
        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          value={form.full_name}
          onChange={handleChange}
          className="p-2 border rounded w-full bg-gray-900 text-white"
        />

        <label className="block text-white mb-1">Email</label>
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="p-2 border rounded w-full bg-gray-900 text-white"
        />

        <div className="relative">
          <label className="block text-white mb-1">Password</label>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="p-2 border rounded w-full bg-gray-900 text-white pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-9 text-gray-400 hover:text-white"
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>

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

        <label className="block text-white mb-1">Date of Birth</label>
        <input
          type="date"
          name="date_of_birth"
          value={form.date_of_birth}
          onChange={handleChange}
          className="p-2 border rounded w-full bg-gray-900 text-white"
        />

        <label className="block text-white mb-1">Gender</label>
        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          className="p-2 border rounded w-full bg-gray-900 text-white"
        >
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        <button
          type="submit"
          className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded w-full"
        >
          {clientProfile ? "Update Profile" : "Create Profile"}
        </button>
      </form>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-xl w-full max-w-sm shadow-lg text-center">
            <h3 className="text-lg font-bold mb-4">
              {clientProfile ? "Confirm update your profile?" : "Confirm create profile?"}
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

export default ClientProfile;
