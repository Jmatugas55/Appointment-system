import { BrowserRouter,Routes, Route } from "react-router-dom";
import LandingPage from "./landing_pages/first_landing_page";
import AdminDashboard from "./landing_pages/Admin_dashboard";
import UserList from "./data_retrieval/userList";
import Client_dashboard from "./landing_pages/Client_dashboard";
import Staff_dashboard from "./landing_pages/Staff_dashboard";
import StaffManagement from "./components/staffManagement";
import StaffProfileList from "./data_retrieval/staffProfileList";


function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/userlist" element={<UserList />} />
      <Route path="/admin_dashboard" element={<AdminDashboard />} />
      <Route path="/client_dashboard" element={<Client_dashboard />} />
      <Route path="/staff_dashboard" element={<Staff_dashboard />} />
      <Route path="/staff-management" element={<StaffManagement />} />
      <Route path="/staff-profile-list" element={<StaffProfileList />} />
    </Routes>
    </BrowserRouter>
  );
}

export default App;
