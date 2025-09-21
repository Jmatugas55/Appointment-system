import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaHome } from "react-icons/fa";

const API = "http://localhost:5000/api";

const ServiceList = () => {
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [form, setForm] = useState({
    service_name: "",
    description: "",
    duration: "",
    price: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    if (!search) {
      setFilteredServices(services);
      return;
    }
    const query = search.toLowerCase();
    const filtered = services.filter(
      (s) =>
        s.service_name?.toLowerCase().includes(query) ||
        s.description?.toLowerCase().includes(query) ||
        s.duration?.toString().includes(query) ||
        s.price?.toString().includes(query)
    );
    setFilteredServices(filtered);
  }, [search, services]);

  const fetchServices = async () => {
    try {
      const res = await axios.get(`${API}/services`);
      setServices(res.data);
      setFilteredServices(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API}/services/${editingId}`, form);
        setEditingId(null);
      } else {
        await axios.post(`${API}/services`, form);
      }
      setForm({ service_name: "", description: "", duration: "", price: "" });
      setShowModal(false);
      fetchServices();
    } catch (err) {
      console.error(err);
      alert("Error saving service");
    }
  };

  const handleEdit = (service) => {
    setForm({
      service_name: service.service_name || "",
      description: service.description || "",
      duration: service.duration || "",
      price: service.price || "",
    });
    setEditingId(service.service_id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      try {
        await axios.delete(`${API}/services/${id}`);
        fetchServices();
      } catch (err) {
        console.error(err);
        alert("Error deleting service");
      }
    }
  };

  return (
    <div className="p-6 text-white">
      <h2 className="text-2xl font-bold mb-4">Services</h2>

      {/* Search */}
      <div className="mb-4 flex justify-between items-center">
        <input
          type="text"
          placeholder="Search by name, description, duration, price"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 rounded-lg border border-gray-400 bg-gray-800 text-white w-1/3"
        />
        <button
          onClick={() => {
            setEditingId(null);
            setForm({ service_name: "", description: "", duration: "", price: "" });
            setShowModal(true);
          }}
          className="px-4 py-2 bg-blue-600 rounded text-white cursor-pointer"
        >
          + Add Service
        </button>
      </div>

      {/* Services Table */}
      <table className="w-full border-collapse bg-gray-800 text-white rounded shadow">
        <thead>
          <tr className="bg-gray-700">
            <th className="p-2 border">ID</th>
            <th className="p-2 border">Service Name</th>
            <th className="p-2 border">Description</th>
            <th className="p-2 border">Duration</th>
            <th className="p-2 border">Price</th>
            <th className="p-2 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredServices.map((s) => (
            <tr key={s.service_id} className="hover:bg-gray-700">
              <td className="border p-2">{s.service_id}</td>
              <td className="border p-2">{s.service_name}</td>
              <td className="border p-2">{s.description}</td>
              <td className="border p-2">{s.duration} hours</td>
              <td className="border p-2">₱{s.price}</td>
              <td className="border p-2 space-x-2">
                <button
                  onClick={() => handleEdit(s)}
                  className="px-3 py-1 bg-yellow-500 rounded text-white cursor-pointer"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(s.service_id)}
                  className="px-3 py-1 bg-red-600 rounded text-white cursor-pointer"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/80 bg-opacity-50 z-50">
          <div className="bg-gray-900 p-6 rounded-lg w-full max-w-md">
            <div className="flex justify-end mb-2">
              <button onClick={() => setShowModal(false)}>
                <FaHome className="w-8 h-8 cursor-pointer" />
              </button>
            </div>
            <h3 className="text-xl font-bold mb-4">{editingId ? "Edit Service" : "Add Service"}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                name="service_name"
                placeholder="Service Name"
                value={form.service_name}
                onChange={handleChange}
                required
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <textarea
                name="description"
                placeholder="Description"
                value={form.description}
                onChange={handleChange}
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="number"
                name="duration"
                placeholder="Duration (hours)"
                value={form.duration}
                onChange={handleChange}
                required
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />
              <input
                type="number"
                step="0.01"
                name="price"
                placeholder="Price"
                value={form.price}
                onChange={handleChange}
                required
                className="p-2 border rounded w-full bg-gray-800 text-white"
              />

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-600 rounded text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 rounded text-white"
                >
                  {editingId ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceList;
