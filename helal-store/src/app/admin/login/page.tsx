'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAdmin, verifyOTP, sendRecoveryOTP } from '@/app/actions/auth';
import { motion } from 'framer-motion';
import { AlertCircle, Shield } from 'lucide-react';

export default function AdminLogin() {
  const router = useRouter();
  const [step, setStep] = useState<'login' | 'otp'>('login');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showRecovery, setShowRecovery] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setShowRecovery(false);
    setLoading(true);
    setIsRateLimited(false);
    
    try {
      // Sanitize input before sending
      const sanitizedPassword = password.trim();
      
      if (!sanitizedPassword) {
        setError('Password cannot be empty');
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append('password', sanitizedPassword);

      const res = await loginAdmin(null, formData);
      
      if (res?.success) {
        // Successful login - redirect to dashboard
        router.push('/admin/dashboard');
        router.refresh();
      } else if (res?.error) {
        setError(res.error);
        if (res.rateLimited) {
          setIsRateLimited(true);
        }
        if (res.triggerOTP) {
          setShowRecovery(true);
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecoveryOTP = async () => {
    setMessage('Sending OTP to <admin-phone>...');
    setError('');
    const res = await sendRecoveryOTP();
    if (res.success) {
      setStep('otp');
      setMessage(res.message || 'OTP sent! Check your phone or server console.');
      setShowRecovery(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    
    try {
      // Sanitize OTP input
      const sanitizedOtp = otp.trim().replace(/\D/g, '');
      
      if (sanitizedOtp.length !== 6) {
        setError('OTP must be exactly 6 digits');
        setLoading(false);
        return;
      }

      const res = await verifyOTP(sanitizedOtp);
      if (res.success) {
        // Successful OTP verification - redirect to dashboard
        router.push('/admin/dashboard');
        router.refresh();
      } else {
        setError(res.error || 'Invalid OTP');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-700"
      >
        <div className="flex items-center justify-center mb-6">
          <Shield className="text-yellow-400 mr-3" size={32} />
          <h2 className="text-2xl font-bold text-yellow-400">Admin Portal</h2>
        </div>
        
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg mb-4 text-sm flex items-start gap-2">
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        
        {message && (
          <div className="bg-green-500/20 border border-green-500/50 text-green-400 p-3 rounded-lg mb-4 text-sm text-center">
            {message}
          </div>
        )}

        {step === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2 font-medium">Admin Password</label>
              <input
                type="password"
                className="w-full p-3 bg-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-yellow-400 transition-all text-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your admin password"
                required
                disabled={loading || isRateLimited}
                maxLength={100}
                autoComplete="current-password"
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-yellow-400 text-gray-900 font-bold rounded-lg hover:bg-yellow-300 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login to Dashboard'}
            </button>
            
            {showRecovery && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={handleRecoveryOTP}
                  className="w-full py-3 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                  <AlertCircle size={20} />
                  Recover via OTP (SMS to <admin-phone>)
                </button>
              </motion.div>
            )}
            
            <div className="text-center">
              <button
                type="button"
                onClick={handleRecoveryOTP}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors underline"
              >
                Forgot Password? Send OTP
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2 font-medium text-center">
                Enter 6-Digit OTP Code
              </label>
              <p className="text-xs text-gray-500 mb-3 text-center">
                Check your phone (<admin-phone>) or server console
              </p>
              <input
                type="text"
                className="w-full p-4 bg-gray-700 rounded-lg outline-none focus:ring-2 focus:ring-yellow-400 transition-all text-center tracking-widest text-2xl font-bold text-white"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                maxLength={6}
                required
                disabled={loading}
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-yellow-400 text-gray-900 font-bold rounded-lg hover:bg-yellow-300 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Verifying...' : 'Verify & Login'}
            </button>
            
            <button
              type="button"
              onClick={() => {
                setStep('login');
                setOtp('');
                setError('');
                setMessage('');
              }}
              disabled={loading}
              className="w-full text-sm text-gray-500 hover:text-gray-300 transition-colors disabled:opacity-50"
            >
              ← Back to Login
            </button>
          </form>
        )}
        
        <div className="mt-6 pt-6 border-t border-gray-700 text-center text-xs text-gray-500">
          <p>Helal Store Admin Panel</p>
          <p className="mt-1">Secure Access Only</p>
        </div>
      </motion.div>
    </div>
  );
        }
