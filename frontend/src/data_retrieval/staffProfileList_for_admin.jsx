import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaHome } from "react-icons/fa";

const API = "http://localhost:5000/api";

const StaffProfileListFormAdmin = () => {
  const [staffList, setStaffList] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({
    specialty: "",
    contact_number: "",
    address: "",
    available: 1,
    profile_picture: null,
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const loggedInUser = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchStaff();
    fetchServices();
  }, []);

  useEffect(() => {
    // Filter staff whenever search or staffList changes
    const filtered = staffList.filter(
      (s) =>
        s.full_name.toLowerCase().includes(search.toLowerCase()) ||
        s.specialty.toLowerCase().includes(search.toLowerCase()) ||
        s.contact_number.toLowerCase().includes(search.toLowerCase()) ||
        (search.toLowerCase() === "available" && s.available === 1) ||
        (search.toLowerCase() === "not available" && s.available === 0)
    );
    setFilteredStaff(filtered);
  }, [search, staffList]);

  const fetchStaff = async () => {
    try {
      const res = await axios.get(`${API}/staff`);
      setStaffList(res.data);
      setFilteredStaff(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchServices = async () => {
    try {
      const res = await axios.get(`${API}/services`);
      setServices(res.data);
    } catch (err) {
      console.error("Error fetching services", err);
    }
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("specialty", form.specialty);
      fd.append("contact_number", form.contact_number);
      fd.append("address", form.address);
      fd.append("available", form.available);
      if (form.profile_picture) {
        fd.append("profile_picture", form.profile_picture);
      }
      fd.append("user_id", loggedInUser.user_id);

      if (editingId) {
        await axios.put(`${API}/staff/${editingId}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await axios.post(`${API}/staff`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setForm({
        specialty: "",
        contact_number: "",
        address: "",
        available: 1,
        profile_picture: null,
      });
      setEditingId(null);
      setShowEditModal(false);
      fetchStaff();
    } catch (err) {
      console.error(err);
      alert("Error saving staff");
    }
  };

  const handleEdit = (staff) => {
    setForm({
      specialty: staff.specialty,
      contact_number: staff.contact_number,
      address: staff.address,
      available: staff.available,
      profile_picture: null,
    });
    setEditingId(staff.staff_id);
    setShowEditModal(true);
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/staff/${deleteId}`);
      fetchStaff();
      setShowDeleteModal(false);
    } catch (err) {
      console.error(err);
      alert("Error deleting staff");
    }
  };

  return (
    <div className="p-6 text-white">
      <h2 className="text-3xl font-bold mb-6">Staff Management</h2>

      {/* Search bar */}
      <div className="mb-4 flex justify-end">
        <input
          type="text"
          placeholder="Search by name, specialty, contact, availability"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 rounded-lg border border-gray-400 bg-gray-800 text-white w-1/3"
        />
      </div>

      {/* Staff Table */}
      <div className="overflow-x-auto shadow rounded-lg">
        <table className="w-full border-collapse bg-gray-800 rounded-lg text-white">
          <thead className="bg-gray-700">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Profile Picture</th>
              <th className="border p-3">Full Name</th>
              <th className="border p-3">Specialty</th>
              <th className="border p-3">Contact</th>
              <th className="border p-3">Address</th>
              <th className="border p-3">Available</th>
              <th className="border p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStaff.map((s) => (
              <tr key={s.staff_id} className="hover:bg-gray-700">
                <td className="border p-3">{s.staff_id}</td>
                <td className="border p-3 text-center">
                  {s.profile_picture ? (
                    <img
                      src={`http://localhost:5000/uploads/${s.profile_picture}`}
                      alt="Profile"
                      className="w-12 h-12 object-cover rounded-full mx-auto border-2 border-blue-500"
                    />
                  ) : (
                    <span className="text-gray-400">No Image</span>
                  )}
                </td>
                <td className="border p-3">{s.full_name}</td>
                <td className="border p-3">{s.specialty}</td>
                <td className="border p-3">{s.contact_number}</td>
                <td className="border p-3">{s.address}</td>
                <td className="border p-3">
                  {s.available ? (
                    <span className="text-green-400 font-bold">Yes</span>
                  ) : (
                    <span className="text-red-400 font-bold">No</span>
                  )}
                </td>
                <td className="border p-3 text-center space-x-2">
                  <button
                    onClick={() => handleEdit(s)}
                    className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setDeleteId(s.staff_id);
                      setShowDeleteModal(true);
                    }}
                    className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modals remain unchanged */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className=" bg-gray-900 p-6 rounded-xl w-full max-w-md shadow-lg border border-gray-700">
            <div className="justify-end flex">
              <button onClick={() => setShowEditModal(false)}>
                <FaHome className="w-8 h-8 cursor-pointer" />
              </button>
            </div>
            <h3 className="text-xl font-bold mb-4 text-blue-400">
              {editingId ? "Edit Staff" : "Add Staff"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <select
                name="specialty"
                value={form.specialty}
                onChange={handleChange}
                required
                className="p-2 border border-gray-700 rounded w-full bg-gray-800 text-white"
              >
                <option value="">-- Select Service --</option>
                {services.map((service) => (
                  <option key={service.service_id} value={service.service_name}>
                    {service.service_name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                name="contact_number"
                placeholder="Contact Number"
                value={form.contact_number}
                onChange={handleChange}
                className="p-2 border border-gray-700 rounded w-full bg-gray-800 text-white"
              />
              <input
                type="text"
                name="address"
                placeholder="Address"
                value={form.address}
                onChange={handleChange}
                className="p-2 border border-gray-700 rounded w-full bg-gray-800 text-white"
              />
              <select
                name="available"
                value={form.available}
                onChange={handleChange}
                className="p-2 border border-gray-700 rounded w-full bg-gray-800 text-white"
              >
                <option value={1}>Available</option>
                <option value={0}>Not Available</option>
              </select>
              <input
                type="file"
                name="profile_picture"
                accept="image/*"
                onChange={handleFileChange}
                className="text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  {editingId ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-xl w-full max-w-sm shadow-lg border border-gray-700 text-center">
            <h3 className="text-lg font-bold mb-4 text-red-400">Confirm Delete</h3>
            <p className="mb-6 text-gray-300">
              Are you sure you want to delete this staff?
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffProfileListFormAdmin;
