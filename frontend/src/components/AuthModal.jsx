import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const AuthModal = ({ isRegister, setIsRegister, closeModal }) => {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "client",
  });

  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState(""); // "success" or "error"
  const navigate = useNavigate();

  // ===== Show modal with delay =====
  const showModal = (message, type = "success") => {
    setModalMessage(message);
    setModalType(type);
    setTimeout(() => {
      setModalMessage("");
      setModalType("");
    }, 2000); // 2 seconds delay
  };

  // ===== Handle Register =====
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/users`, form);
      showModal(res.data.message, "success");
    } catch (err) {
      showModal(err.response?.data?.message || "Error registering", "error");
    }
  };

  // ===== Handle Login =====
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/login`, {
        email: form.email,
        password: form.password,
      });

      const user = res.data.user;
      showModal(res.data.message, "success");

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("token", res.data.token);

        // Delay navigation to show success modal
        setTimeout(() => {
          closeModal();
          if (user.role === "admin") {
            navigate("/admin_dashboard");
          } else if (user.role === "staff") {
            navigate("/staff_dashboard", { state: { userId: user.user_id } });
          } else {
            navigate("/client_dashboard", { state: { userId: user.user_id } });
          }
        }, 2000); // 2 seconds
      }
    } catch (err) {
      showModal(err.response?.data?.message || "Login failed", "error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-900 text-white rounded-xl p-8 w-full max-w-md relative shadow-2xl">
        {/* Close Button */}
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
          onClick={closeModal}
        >
          ✖
        </button>

        {/* Success/Error Modal */}
        {modalMessage && (
          <div
            className={`mb-4 p-3 text-center rounded ${
              modalType === "success"
                ? "bg-green-600 text-white"
                : "bg-red-600 text-white"
            }`}
          >
            {modalMessage}
          </div>
        )}

        {/* Forms */}
        {isRegister ? (
          <>
            <h2 className="text-2xl font-bold mb-6 text-center">Register</h2>
            <form onSubmit={handleRegister} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
              />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
              />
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
                Register
              </button>
            </form>
            <p className="mt-4 text-sm text-center text-gray-400">
              Already have an account?{" "}
              <button
                onClick={() => setIsRegister(false)}
                className="text-blue-400 hover:underline"
              >
                Login here
              </button>
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
              />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700"
              />
              <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold">
                Login
              </button>
            </form>
            <p className="mt-4 text-sm text-center text-gray-400">
              Don’t have an account?{" "}
              <button
                onClick={() => setIsRegister(true)}
                className="text-blue-400 hover:underline"
              >
                Register here
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
