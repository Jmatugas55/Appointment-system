import React, { useState } from "react";
import { CalendarDays, Clock, Users, Shield } from "lucide-react";
import AuthModal from "../components/AuthModal";


const LandingPage = () => {
  const [showModal, setShowModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white min-h-screen flex flex-col">
      <nav className="flex justify-between items-center p-6 bg-gray-900/60 backdrop-blur-lg shadow-lg sticky top-0 z-50">
        <h1 className="text-2xl font-bold tracking-wide">
          Appointment<span className="text-blue-500">Sys</span>
        </h1>
        <div className="space-x-6">
          <a href="#features" className="hover:text-blue-400">Features</a>
          <a href="#about" className="hover:text-blue-400">About</a>
          <a href="#contact" className="hover:text-blue-400">Contact</a>
        </div>
        <button
          onClick={() => {
            setIsRegister(false);
            setShowModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg font-semibold transition-all cursor-pointer"
        >
          Get Started
        </button>
      </nav>

      <header className="flex flex-col items-center justify-center text-center flex-1 px-6 py-20">
        <h2 className="text-4xl md:text-6xl font-extrabold leading-tight">
          Manage Your Appointments <br /> with Ease & Efficiency
        </h2>
        <p className="mt-6 text-lg md:text-xl text-gray-300 max-w-2xl">
          A modern solution to schedule, track, and manage appointments anytime, anywhere.
        </p>
        <div className="mt-10">
          <button
            onClick={() => {
              setIsRegister(false);
              setShowModal(true);
            }}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold text-lg shadow-lg transition-all"
          >
            Book an Appointment
          </button>
        </div>
      </header>

      <section id="features" className="py-20 bg-gray-800/50 backdrop-blur-lg">
        <h3 className="text-center text-3xl font-bold mb-12">Key Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-6xl mx-auto">
          <FeatureCard
            icon={<CalendarDays size={40} />}
            title="Smart Scheduling"
            desc="Easily book and manage appointments with an intuitive interface."
          />
          <FeatureCard
            icon={<Clock size={40} />}
            title="Time Management"
            desc="Reduce missed schedules with reminders and smart time tracking."
          />
          <FeatureCard
            icon={<Users size={40} />}
            title="Multi-User Access"
            desc="Allow clients, staff, and admins to collaborate seamlessly."
          />
          <FeatureCard
            icon={<Shield size={40} />}
            title="Secure & Reliable"
            desc="Data encryption ensures your appointments are safe."
          />
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-blue-700 to-indigo-800 text-center">
        <h3 className="text-3xl md:text-4xl font-bold mb-6">Ready to Get Started?</h3>
        <p className="text-gray-200 mb-8 text-lg">
          Join hundreds of users already simplifying their schedules.
        </p>
        <button
          onClick={() => {
            setIsRegister(true);
            setShowModal(true);
          }}
          className="px-8 py-4 bg-black hover:bg-gray-900 rounded-xl font-semibold text-lg shadow-lg transition-all"
        >
          Sign Up Now
        </button>
      </section>

      <footer id="contact" className="bg-gray-900 py-10 text-center text-gray-400 text-sm">
        <p>&copy; {new Date().getFullYear()} AppointmentSys. All rights reserved.</p>
      </footer>

      {showModal && (
        <AuthModal
          isRegister={isRegister}
          setIsRegister={setIsRegister}
          closeModal={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }) => {
  return (
    <div className="bg-gray-900/80 p-6 rounded-2xl shadow-lg flex flex-col items-center text-center transform transition-transform duration-300 hover:scale-105">
      <div className="text-blue-500 mb-4">{icon}</div>
      <h4 className="font-semibold text-xl mb-2">{title}</h4>
      <p className="text-gray-400">{desc}</p>
    </div>
  );
};

export default LandingPage;
