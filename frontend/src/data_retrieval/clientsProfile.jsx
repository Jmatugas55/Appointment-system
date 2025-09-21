import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaHome } from "react-icons/fa";

const API = "http://localhost:5000/api";

const ClientList = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [form, setForm] = useState({
    user_id: "",
    full_name: "",
    contact_number: "",
    address: "",
    date_of_birth: "",
    gender: "male",
  });
  const [file, setFile] = useState(null);
  const [editingClient, setEditingClient] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (!search) {
      setFilteredClients(clients);
      return;
    }
    const filtered = clients.filter((c) => {
      return (
        c.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        c.email?.toLowerCase().includes(search.toLowerCase()) ||
        c.contact_number?.toLowerCase().includes(search.toLowerCase()) ||
        c.gender?.toLowerCase().includes(search.toLowerCase())
      );
    });
    setFilteredClients(filtered);
  }, [search, clients]);

  const fetchClients = async () => {
    try {
      const res = await axios.get(`${API}/clients`);
      setClients(res.data);
      setFilteredClients(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (editingClient) {
      setEditingClient({ ...editingClient, [name]: value });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleFileChange = (e) => {
    if (editingClient) {
      setEditingClient({ ...editingClient, profile_picture: e.target.files[0] });
    } else {
      setFile(e.target.files[0]);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(form).forEach((key) => formData.append(key, form[key]));
    if (file) formData.append("profile_picture", file);

    try {
      await axios.post(`${API}/clients`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm({
        user_id: "",
        full_name: "",
        contact_number: "",
        address: "",
        date_of_birth: "",
        gender: "male",
      });
      setFile(null);
      setShowAddModal(false);
      fetchClients();
    } catch (err) {
      console.error(err);
      alert("Error adding client");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingClient) return;

    const formData = new FormData();
    Object.keys(editingClient).forEach((key) =>
      formData.append(key, editingClient[key])
    );
    if (editingClient.profile_picture instanceof File) {
      formData.append("profile_picture", editingClient.profile_picture);
    }

    try {
      await axios.put(`${API}/clients/${editingClient.client_id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setEditingClient(null);
      fetchClients();
    } catch (err) {
      console.error(err);
      alert("Error updating client");
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await axios.delete(`${API}/clients/${deleteId}`);
      setDeleteId(null);
      fetchClients();
    } catch (err) {
      console.error(err);
      alert("Error deleting client");
    }
  };

  return (
    <div className="p-6 text-white w-270">
      <div className="gap-y-2 items-center mb-4 flex justify-between">
        <h2 className="text-2xl font-bold">Clients</h2>
        <input
          type="text"
          placeholder="Search by name, email, contact, gender"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 rounded-lg border border-gray-400 bg-gray-800 text-white w-1/3"
        />
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-green-600 rounded text-white mt-4 cursor-pointer"
        >
          Add Client
        </button>
      </div>
      <table className="w-full border-collapse bg-gray-800 text-white rounded">
        <thead>
          <tr className="bg-gray-700">
            <th className="p-2 border">ID</th>
            <th className="p-2 border">Profile Picture</th>
            <th className="p-2 border">Full Name</th>
            <th className="p-2 border">Email</th>
            <th className="p-2 border">Contact</th>
            <th className="p-2 border">Address</th>
            <th className="p-2 border">DOB</th>
            <th className="p-2 border">Gender</th>
            <th className="p-2 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredClients.map((c) => (
            <tr key={c.client_id} className="hover:bg-gray-700">
              <td className="border p-2">{c.client_id}</td>
              <td className="border p-2">
                {c.profile_picture ? (
                  <img
                    src={`http://localhost:5000/uploads/${c.profile_picture}`}
                    alt="profile"
                    className="w-16 h-16 object-cover rounded-full border"
                  />
                ) : (
                  "No Picture"
                )}
              </td>
              <td className="border p-2">{c.full_name}</td>
              <td className="border p-2">{c.email}</td>
              <td className="border p-2">{c.contact_number}</td>
              <td className="border p-2">{c.address}</td>
              <td className="border p-2">{c.date_of_birth?.split("T")[0]}</td>
              <td className="border p-2">{c.gender}</td>
              <td className="border p-2 space-x-2">
                <button
                  onClick={() => setEditingClient(c)}
                  className="px-3 py-1 bg-yellow-500 rounded text-white w-15 cursor-pointer"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeleteId(c.client_id)}
                  className="px-3 py-1 bg-red-600 rounded text-white cursor-pointer"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {filteredClients.length === 0 && (
            <tr>
              <td colSpan="9" className="text-center p-4 text-gray-400">
                No clients found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center  bg-black/80 bg-opacity-60">
          <div className="bg-gray-900 p-6 rounded-lg w-96">
            <h3 className="text-xl font-bold mb-4">Add Client</h3>
            <form onSubmit={handleAddSubmit} className="space-y-3">
              <input
                type="number"
                name="user_id"
                placeholder="User ID"
                value={form.user_id}
                onChange={handleChange}
                required
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="text"
                name="full_name"
                placeholder="Full Name"
                value={form.full_name}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="text"
                name="contact_number"
                placeholder="Contact Number"
                value={form.contact_number}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="text"
                name="address"
                placeholder="Address"
                value={form.address}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <input
                type="file"
                onChange={handleFileChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <div className="flex justify-between mt-4">
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 rounded text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-gray-600 rounded text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingClient && (
        <div className="fixed inset-0 flex items-center justify-center  bg-black/80 bg-opacity-60">
          <div className="bg-gray-900 p-6 rounded-lg w-96">
            <div className="justify-end flex">
            <button onClick={() => setEditingClient(false)}>
                                    <FaHome className="w-8 h-8 cursor-pointer" />
            </button>
            </div>
            <h3 className="text-xl font-bold mb-4">Edit Client</h3>
            <form onSubmit={handleEditSubmit} className="space-y-3">
              <input
                type="text"
                name="full_name"
                value={editingClient.full_name}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="text"
                name="contact_number"
                value={editingClient.contact_number || ""}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="text"
                name="address"
                value={editingClient.address || ""}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="date"
                name="date_of_birth"
                value={
                  editingClient.date_of_birth
                    ? editingClient.date_of_birth.split("T")[0]
                    : ""
                }
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <select
                name="gender"
                value={editingClient.gender || "male"}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <input
                type="file"
                onChange={handleFileChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <div className="flex justify-between mt-4">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 rounded text-white"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingClient(null)}
                  className="px-4 py-2 bg-gray-600 rounded text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 flex items-center justify-center  bg-black/80 bg-opacity-60">
          <div className="bg-gray-900 p-6 rounded-lg w-80 text-center">
            <h3 className="text-xl font-bold mb-4">Confirm Delete</h3>
            <p className="mb-6">Are you sure you want to delete this client?</p>
            <div className="flex justify-around">
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 rounded text-white"
              >
            Delete
              </button>
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 bg-gray-600 rounded text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientList;
