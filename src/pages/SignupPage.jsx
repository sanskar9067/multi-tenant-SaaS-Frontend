import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Layout, Check, Mail, Lock, User, Github, Loader2, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useToast } from '../context/toast.context.jsx';

export default function SignupPage() {
  const toast = useToast();
  const [step, setStep] = useState('signup'); // 'signup', 'otp', 'complete'
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // OTP Timer
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 8;
  };

  const getFieldError = (field) => {
    if (!touched[field]) return null;
    
    switch(field) {
      case 'fullName':
        return formData.fullName.length < 2 ? 'Name must be at least 2 characters' : null;
      case 'email':
        return !validateEmail(formData.email) ? 'Please enter a valid email' : null;
      case 'password':
        return !validatePassword(formData.password) ? 'Password must be at least 8 characters' : null;
      case 'confirmPassword':
        return formData.password !== formData.confirmPassword ? 'Passwords do not match' : null;
      default:
        return null;
    }
  };

  const isFieldValid = (field) => {
    return touched[field] && !getFieldError(field) && formData[field];
  };

  const isFormValid = () => {
    return (
      formData.fullName.length >= 2 &&
      validateEmail(formData.email) &&
      validatePassword(formData.password) &&
      formData.password === formData.confirmPassword
    );
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async () => {
    if (!isFormValid()) return;
    
    try {
      setIsLoading(true);
      // Simulate API call to send OTP
      console.log(formData);
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/v1/auth/signup`, { 
        name: formData.fullName,
        email: formData.email,
        password: formData.password
       });
      if(response.data.success) {
        // In real app, handle response accordingly
        console.log(response.data);
        setIsLoading(false);
        setStep('otp');
        setResendTimer(60); // Start 60 second countdown
        toast.success('Verification code sent to your email');
      } else {
        setIsLoading(false);
        const errorMessage = response.data.message || 'Signup failed. Please try again.';
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error('Signup error:', error);
      setIsLoading(false);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred during signup. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleOtpChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setOtpError('');

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;
    
    const newOtp = pastedData.split('').concat(Array(6).fill('')).slice(0, 6);
    setOtp(newOtp);
    
    // Focus last filled input or next empty
    const focusIndex = Math.min(pastedData.length, 5);
    const input = document.getElementById(`otp-${focusIndex}`);
    if (input) input.focus();
  };

  const handleVerifyOtp = async () => {
    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      setOtpError('Please enter all 6 digits');
      toast.error('Please enter all 6 digits');
      return;
    }

    try {
      setIsLoading(true);
      // Simulate API call to verify OTP
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/v1/auth/verify-otp`, { 
        otp: otpValue,
        email: formData.email
      });    
      if(res.data.success) {
        setIsLoading(false);
        setStep('complete');
        toast.success('Email verified successfully!');
      } else {
        setIsLoading(false);
        const errorMessage = res.data.message || 'Invalid OTP. Please try again.';
        setOtpError(errorMessage);
        toast.error(errorMessage);
        setOtp(['', '', '', '', '', '']);
        document.getElementById('otp-0')?.focus();
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      setIsLoading(false);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred during verification. Please try again.';
      setOtpError(errorMessage);
      toast.error(errorMessage);
      setOtp(['', '', '', '', '', '']);
      document.getElementById('otp-0')?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    
    try {
      setIsLoading(true);
      setOtp(['', '', '', '', '', '']);
      setOtpError('');
      // Simulate API call to resend OTP
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/v1/auth/resend-otp`, { 
        email: formData.email
      });
      setIsLoading(false);
      setResendTimer(60);
      toast.success('Verification code resent to your email');
      document.getElementById('otp-0')?.focus();
    } catch (error) {
      console.error('Resend OTP error:', error);
      setIsLoading(false);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to resend verification code. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleSocialSignup = (provider) => {
    console.log(`Signing up with ${provider}`);
  };

  const isOtpComplete = otp.every(digit => digit !== '');

  // Complete Screen
  if (step === 'complete') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center animate-scale-in">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Welcome to TaskFlow!</h2>
          <p className="text-gray-600 mb-8">Your account has been created and verified successfully.</p>
          
          <div className="bg-indigo-50 rounded-xl p-6 mb-8 text-left">
            <h3 className="font-semibold text-gray-900 mb-4">Next Steps:</h3>
            <div className="space-y-3">
              {[
                'Create your first organization',
                'Invite team members',
                'Set up your first board',
                'Start collaborating in real time'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">{i + 1}</span>
                  </div>
                  <span className="text-gray-700">{step}</span>
                </div>
              ))}
            </div>
          </div>
          
          <Link to="/login" className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-semibold shadow-md hover:shadow-lg">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  // OTP Verification Screen
  if (step === 'otp') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md mx-auto animate-scale-in">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
            <button
              onClick={() => setStep('signup')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>

            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-indigo-600" />
              </div>
              <h2 className="text-3xl font-bold mb-2">Verify Your Email</h2>
              <p className="text-gray-600">
                We've sent a 6-digit code to<br />
                <span className="font-semibold text-gray-900">{formData.email}</span>
              </p>
            </div>

            {/* OTP Input */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3 text-center">
                Enter verification code
              </label>
              <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className={`w-12 h-14 text-center text-2xl font-bold border-2 rounded-lg focus:outline-none transition-all ${
                      otpError
                        ? 'border-red-300 focus:border-red-500'
                        : digit
                        ? 'border-indigo-500'
                        : 'border-gray-200 focus:border-indigo-500'
                    }`}
                  />
                ))}
              </div>
              {otpError && (
                <div className="mt-3 flex items-center justify-center gap-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>{otpError}</span>
                </div>
              )}
            </div>

            {/* Verify Button */}
            <button
              onClick={handleVerifyOtp}
              disabled={!isOtpComplete || isLoading}
              className={`w-full py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 mb-4 ${
                isOtpComplete && !isLoading
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify Email'
              )}
            </button>

            {/* Resend OTP */}
            <div className="text-center">
              <span className="text-gray-600 text-sm">Didn't receive the code? </span>
              {resendTimer > 0 ? (
                <span className="text-gray-500 text-sm font-medium">
                  Resend in {resendTimer}s
                </span>
              ) : (
                <button
                  onClick={handleResendOtp}
                  disabled={isLoading}
                  className="text-indigo-600 font-semibold text-sm hover:text-indigo-700 disabled:opacity-50"
                >
                  Resend Code
                </button>
              )}
            </div>

            {/* Helper Text */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600 text-center">
              <p className="mb-2">💡 <strong>Demo Tip:</strong></p>
              <p>Use code <span className="font-mono font-bold text-indigo-600">123456</span> to verify</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Signup Form Screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Illustration/Preview */}
        <div className="hidden lg:flex flex-col justify-center p-8 animate-slide-in-left">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl flex items-center justify-center">
                <Layout className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">TaskFlow</span>
            </div>
            
            <h1 className="text-4xl font-bold mb-4 text-gray-900">
              Start Collaborating<br />in Real Time
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Join thousands of teams already working smarter with instant updates and seamless coordination.
            </p>
          </div>

          {/* Visual Preview */}
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100">
            <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Live collaboration</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {['To Do', 'In Progress', 'Done'].map((column, i) => (
                <div key={column} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-3">
                  <div className="text-xs font-semibold text-gray-700 mb-2">{column}</div>
                  <div className="space-y-2">
                    {[1, 2].map(j => (
                      <div key={j} className="bg-white rounded p-2 shadow-sm text-xs text-gray-600 animate-float" style={{ animationDelay: `${(i * 2 + j) * 0.2}s` }}>
                        Task {j}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            {[
              { label: 'Active Users', value: '50K+' },
              { label: 'Tasks Created', value: '2M+' },
              { label: 'Uptime', value: '99.9%' }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-2xl font-bold text-indigo-600">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Signup Form */}
        <div className="w-full max-w-md mx-auto animate-slide-in-right">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center gap-2 mb-6 justify-center">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-lg flex items-center justify-center">
                <Layout className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">TaskFlow</span>
            </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-2">Create your account</h2>
              <p className="text-gray-600">Start collaborating with your team today</p>
            </div>

            {/* Social Signup Buttons */}
            <div className="space-y-3 mb-6">
              <button
                onClick={() => handleSocialSignup('Google')}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-all font-medium text-gray-700 flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </button>
              
              <button
                onClick={() => handleSocialSignup('GitHub')}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-all font-medium text-gray-700 flex items-center justify-center gap-3"
              >
                <Github className="w-5 h-5" />
                Continue with GitHub
              </button>
            </div>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">Or continue with email</span>
              </div>
            </div>

            {/* Signup Form */}
            <div className="space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    onBlur={() => handleBlur('fullName')}
                    placeholder="John Doe"
                    className={`w-full pl-11 pr-11 py-3 border-2 rounded-lg focus:outline-none transition-all ${
                      getFieldError('fullName')
                        ? 'border-red-300 focus:border-red-500'
                        : isFieldValid('fullName')
                        ? 'border-green-300 focus:border-green-500'
                        : 'border-gray-200 focus:border-indigo-500'
                    }`}
                  />
                  {isFieldValid('fullName') && (
                    <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                  )}
                  {getFieldError('fullName') && (
                    <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
                  )}
                </div>
                {getFieldError('fullName') && (
                  <p className="mt-1 text-sm text-red-600">{getFieldError('fullName')}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    placeholder="you@company.com"
                    className={`w-full pl-11 pr-11 py-3 border-2 rounded-lg focus:outline-none transition-all ${
                      getFieldError('email')
                        ? 'border-red-300 focus:border-red-500'
                        : isFieldValid('email')
                        ? 'border-green-300 focus:border-green-500'
                        : 'border-gray-200 focus:border-indigo-500'
                    }`}
                  />
                  {isFieldValid('email') && (
                    <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                  )}
                  {getFieldError('email') && (
                    <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
                  )}
                </div>
                {getFieldError('email') && (
                  <p className="mt-1 text-sm text-red-600">{getFieldError('email')}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    onBlur={() => handleBlur('password')}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-11 py-3 border-2 rounded-lg focus:outline-none transition-all ${
                      getFieldError('password')
                        ? 'border-red-300 focus:border-red-500'
                        : isFieldValid('password')
                        ? 'border-green-300 focus:border-green-500'
                        : 'border-gray-200 focus:border-indigo-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {getFieldError('password') && (
                  <p className="mt-1 text-sm text-red-600">{getFieldError('password')}</p>
                )}
                {!getFieldError('password') && touched.password && (
                  <p className="mt-1 text-sm text-gray-500">Must be at least 8 characters</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    onBlur={() => handleBlur('confirmPassword')}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-11 py-3 border-2 rounded-lg focus:outline-none transition-all ${
                      getFieldError('confirmPassword')
                        ? 'border-red-300 focus:border-red-500'
                        : isFieldValid('confirmPassword')
                        ? 'border-green-300 focus:border-green-500'
                        : 'border-gray-200 focus:border-indigo-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {getFieldError('confirmPassword') && (
                  <p className="mt-1 text-sm text-red-600">{getFieldError('confirmPassword')}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={!isFormValid() || isLoading}
                className={`w-full py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                  isFormValid() && !isLoading
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sending verification code...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>

            {/* Security Notice */}
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
              <Lock className="w-4 h-4" />
              <span>Your data is encrypted and secure</span>
            </div>

            {/* Login Link */}
            <div className="mt-6 text-center text-sm">
              <span className="text-gray-600">Already have an account? </span>
              <a href="#" className="text-indigo-600 font-semibold hover:text-indigo-700">
                Log in
              </a>
            </div>

            {/* Terms & Privacy */}
            <div className="mt-6 text-center text-xs text-gray-500">
              By creating an account, you agree to our{' '}
              <a href="#" className="text-indigo-600 hover:underline">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="text-indigo-600 hover:underline">Privacy Policy</a>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slide-in-left {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slide-in-right {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-slide-in-left {
          animation: slide-in-left 0.5s ease forwards;
        }

        .animate-slide-in-right {
          animation: slide-in-right 0.5s ease forwards;
        }

        .animate-scale-in {
          animation: scale-in 0.4s ease forwards;
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}