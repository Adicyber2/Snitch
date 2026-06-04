import React, { useState } from 'react';

import { useAuth } from "../hook/useAuth.js"

const Register = () => {


  const { handleRegister } = useAuth()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contactNumber: '',
    password: '',
    isSeller: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await handleRegister({
      email: formData.email,
      fullname: formData.fullName,
      password: formData.password,
      contact: formData.contactNumber,
      isSeller: formData.isSeller
    })
  };

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1] font-sans flex">
      {/* Left Side - Image & Logo (Hidden on smaller screens) */}
      <div className="hidden lg:flex w-1/2 relative bg-[#0a0a0a]">
        <img
          src="/snitch_model_bg.png"
          alt="Fashion Model"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#131313] pointer-events-none"></div>
        <div className="absolute top-12 left-12 z-10">
          <div className="text-4xl font-light tracking-[0.2em] uppercase text-[#EAB308]">
            Snitch
          </div>
        </div>
      </div>

      {/* Right Side - Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-10 relative">
        {/* Mobile Logo */}
        <div className="lg:hidden absolute top-8 left-8 text-2xl font-light tracking-[0.2em] uppercase text-[#EAB308]">
          Snitch
        </div>

        <div className="w-full max-w-md my-6">
          <h1 className="text-3xl lg:text-4xl font-light mb-8 tracking-tight text-[#e5e2e1]">
            JOIN THE CLUB
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name */}
            <div className="relative">
              <label className="block text-xs uppercase tracking-[0.15em] text-[#d3c5ac] mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full bg-transparent border-0 border-b border-[#4f4633] placeholder-transparent focus:ring-0 focus:border-[#EAB308] focus:outline-none py-2 text-lg text-[#e5e2e1] transition-colors"
              />
            </div>

            {/* Email Address */}
            <div className="relative">
              <label className="block text-xs uppercase tracking-[0.15em] text-[#d3c5ac] mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-transparent border-0 border-b border-[#4f4633] placeholder-transparent focus:ring-0 focus:border-[#EAB308] focus:outline-none py-2 text-lg text-[#e5e2e1] transition-colors"
              />
            </div>

            {/* Contact Number */}
            <div className="relative">
              <label className="block text-xs uppercase tracking-[0.15em] text-[#d3c5ac] mb-2">
                Contact Number
              </label>
              <input
                type="tel"
                name="contactNumber"
                maxLength={10}
                value={formData.contactNumber}
                onChange={handleChange}
                className="w-full bg-transparent border-0 border-b border-[#4f4633] placeholder-transparent focus:ring-0 focus:border-[#EAB308] focus:outline-none py-2 text-lg text-[#e5e2e1] transition-colors"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <label className="block text-xs uppercase tracking-[0.15em] text-[#d3c5ac] mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-transparent border-0 border-b border-[#4f4633] placeholder-transparent focus:ring-0 focus:border-[#EAB308] focus:outline-none py-2 text-lg text-[#e5e2e1] transition-colors"
              />
            </div>

            {/* isSeller Checkbox */}
            <div className="flex items-center pt-4">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  name="isSeller"
                  id="isSeller"
                  checked={formData.isSeller}
                  onChange={handleChange}
                  className="w-5 h-5 appearance-none border border-[#9b8f79] checked:bg-[#EAB308] checked:border-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#131313] transition-colors rounded-none cursor-pointer"
                />
                <svg
                  className={`w-3 h-3 text-[#131313] absolute pointer-events-none transition-opacity ${formData.isSeller ? 'opacity-100' : 'opacity-0'}`}
                  viewBox="0 0 14 10"
                  fill="none"
                >
                  <path d="M1 5L5 9L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <label htmlFor="isSeller" className="ml-4 text-sm text-[#e5e2e1] tracking-wide cursor-pointer">
                Register as a Seller
              </label>

            </div>

            <a href="/api/auth/google" className='ml-4 text-sm text-[#e5e2e1] tracking-wide cursor-pointer'>Continue with Google</a>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="submit"
                className="w-full bg-[#EAB308] text-[#251A00] font-medium uppercase tracking-[0.15em] py-4 rounded-none hover:bg-[#FFD165] transition-colors focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#131313]"
              >
                Create Account
              </button>
            </div>
          </form>

          <div className="mt-8 text-center border-t border-[#2a2a2a] pt-6">
            <p className="text-[#a89d89] text-sm uppercase tracking-wider">
              Already have an account? <a href="/login" className="text-[#EAB308] hover:text-[#FFD165] transition-colors ml-2 font-medium">Sign In</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;