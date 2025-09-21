import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "client",
  });
  const [message, setMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmEdit, setConfirmEdit] = useState(false);
  const [successModal, setSuccessModal] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    // Filter users whenever search changes
    const filtered = users.filter(
      (u) =>
        u.full_name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.role.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [search, users]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API}/users`);
      setUsers(res.data);
      setFilteredUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoginAs = (user) => {
    localStorage.setItem("user", JSON.stringify(user));
    if (user.role === "admin") navigate("/admin_dashboard");
    else if (user.role === "staff")
      navigate("/staff_dashboard", { state: { userId: user.user_id } });
    else navigate("/client_dashboard", { state: { userId: user.user_id } });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingUser) setConfirmEdit(true);
    else saveUser();
  };

  const saveUser = async () => {
    try {
      if (editingUser) {
        await axios.put(`${API}/users/${editingUser.user_id}`, {
          full_name: form.full_name,
          email: form.email,
          role: form.role,
        });
        setSuccessModal("edit");
      } else {
        await axios.post(`${API}/users`, form);
        setSuccessModal("edit");
      }
      setForm({ full_name: "", email: "", password: "", role: "client" });
      setEditingUser(null);
      setShowModal(false);
      setConfirmEdit(false);
      fetchUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error saving user");
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/users/${confirmDelete.user_id}`);
      setSuccessModal("delete");
      setConfirmDelete(null);
      fetchUsers();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error deleting user");
    }
  };

  const openModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setForm({
        full_name: user.full_name,
        email: user.email,
        password: "",
        role: user.role,
      });
    } else {
      setEditingUser(null);
      setForm({ full_name: "", email: "", password: "", role: "client" });
    }
    setShowModal(true);
  };

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Manage Users</h2>

      <div className="flex justify-between mb-4">
        <button
          onClick={() => openModal()}
          className="bg-emerald-600 px-4 py-2 rounded-md hover:bg-emerald-500"
        >
          + Add User
        </button>
        <input
          type="text"
          placeholder="Search by name, email, or role"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 rounded-lg border border-gray-400 bg-gray-800 text-white w-1/3"
        />
      </div>

      {/* ===== Add/Edit Modal ===== */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white rounded-xl p-8 w-full max-w-md relative shadow-2xl">
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
              onClick={() => setShowModal(false)}
            >
              ✖
            </button>
            <h3 className="text-xl font-semibold mb-4 text-center">
              {editingUser ? "Edit User" : "Register New User"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
                required
              />
              {!editingUser && (
                <input
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
                  required
                />
              )}
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
              >
                <option value="client">Client</option>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
              <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold">
                {editingUser ? "Update User" : "Register"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ===== Confirmation & Success Modals (unchanged) ===== */}
      {confirmEdit && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white rounded-xl p-6 w-full max-w-sm shadow-xl text-center">
            <h3 className="text-lg font-semibold mb-4">
              Confirm Update for {editingUser?.full_name}?
            </h3>
            <div className="flex justify-center space-x-4">
              <button
                onClick={saveUser}
                className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-500"
              >
                Update
              </button>
              <button
                onClick={() => setConfirmEdit(false)}
                className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white rounded-xl p-6 w-full max-w-sm shadow-xl text-center">
            <h3 className="text-lg font-semibold mb-4">
              Delete user {confirmDelete.full_name}?
            </h3>
            <div className="flex justify-center space-x-4">
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 rounded hover:bg-red-500"
              >
                Delete
              </button>
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {successModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white rounded-xl p-6 w-full max-w-sm shadow-xl text-center">
            <h3 className="text-lg font-semibold mb-4">
              {successModal === "edit"
                ? "User successfully updated!"
                : "User successfully deleted!"}
            </h3>
            <button
              onClick={() => setSuccessModal(null)}
              className="px-4 py-2 bg-green-600 rounded hover:bg-green-500"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* ===== User Table ===== */}
      <div className="bg-gray-800 rounded-xl shadow-lg p-4 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="py-2 px-3">ID</th>
              <th className="py-2 px-3">Name</th>
              <th className="py-2 px-3">Email</th>
              <th className="py-2 px-3">Role</th>
              <th className="py-2 px-3">Created</th>
              <th className="py-2 px-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr
                key={u.user_id}
                className="border-b border-gray-700 hover:bg-gray-700"
              >
                <td className="py-2 px-3">{u.user_id}</td>
                <td className="py-2 px-3">{u.full_name}</td>
                <td className="py-2 px-3">{u.email}</td>
                <td className="py-2 px-3 capitalize">{u.role}</td>
                <td className="py-2 px-3">
                  {new Date(u.created_at).toLocaleString()}
                </td>
                <td className="py-2 px-3 space-x-2">
                  <button
                    onClick={() => openModal(u)}
                    className="px-3 py-1 bg-yellow-500 rounded hover:bg-yellow-400 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setConfirmDelete(u)}
                    className="px-3 py-1 bg-red-600 rounded hover:bg-red-500 text-sm"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => handleLoginAs(u)}
                    className="px-3 py-1 bg-blue-600 rounded hover:bg-blue-500 text-sm"
                  >
                    Login
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserList;
