import React, { useState } from 'react';
import { useAuth } from "../hook/useAuth.js";
import { useNavigate } from 'react-router';


const Login = () => {
  const { handleLogin } = useAuth();
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
     const user = await handleLogin({
        email: formData.email,
        password: formData.password,
      });
      if(user.role == "buyer"){
        navigate("/")
      }else if(user.role == "seller")
      {
        navigate("/seller/create-product")
      }
        
    } catch (error) {
      console.error("Login failed:", error);
    }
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

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-10 relative">
        {/* Mobile Logo */}
        <div className="lg:hidden absolute top-8 left-8 text-2xl font-light tracking-[0.2em] uppercase text-[#EAB308]">
          Snitch
        </div>

        <div className="w-full max-w-md my-6">
          <h1 className="text-3xl lg:text-4xl font-light mb-8 tracking-tight text-[#e5e2e1]">
            WELCOME BACK
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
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
                required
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
                required
              />
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="submit"
                className="w-full bg-[#EAB308] text-[#251A00] font-medium uppercase tracking-[0.15em] py-4 rounded-none hover:bg-[#FFD165] transition-colors focus:outline-none focus:ring-2 focus:ring-[#EAB308] focus:ring-offset-2 focus:ring-offset-[#131313]"
              >
                Sign In
              </button>
            </div>
          </form>

          <div className="mt-8 text-center border-t border-[#2a2a2a] pt-6">
            <p className="text-[#a89d89] text-sm uppercase tracking-wider">
              Don't have an account? <a href="/register" className="text-[#EAB308] hover:text-[#FFD165] transition-colors ml-2 font-medium">Create Account</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
