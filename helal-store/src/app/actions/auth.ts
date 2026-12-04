'use server';

import { supabaseAdmin as supabase } from '@/utils/supabase/admin';
import { setSession, clearSession } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// ============================================
// SECURITY: Rate Limiting & Attack Prevention
// ============================================

// Store failed login attempts (in production, use Redis)
const loginAttempts = new Map<string, { count: number; blockedUntil: number }>();

// Store OTPs temporarily (in production, use Redis or database)
const otpStore = new Map<string, { otp: string; expires: number; attempts: number }>();
const MAX_OTP_ATTEMPTS = 5;

/**
 * Constant-time string comparison to prevent timing attacks
 * Uses crypto.timingSafeEqual for secure comparison
 */
function constantTimeCompare(a: string, b: string): boolean {
  try {
    // Ensure both strings are same length to prevent timing leaks
    const bufferA = Buffer.from(a.padEnd(256, '\0'));
    const bufferB = Buffer.from(b.padEnd(256, '\0'));
    
    return crypto.timingSafeEqual(bufferA, bufferB);
  } catch {
    return false;
  }
}

/**
 * Sanitize input: trim whitespace and remove dangerous characters
 */
function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .slice(0, 1000); // Limit length to prevent DoS
}

/**
 * Check if IP is rate limited
 */
function isRateLimited(identifier: string): { limited: boolean; remainingTime?: number } {
  const attempt = loginAttempts.get(identifier);
  
  if (!attempt) {
    return { limited: false };
  }

  const now = Date.now();
  
  // Check if still blocked
  if (attempt.blockedUntil > now) {
    const remainingTime = Math.ceil((attempt.blockedUntil - now) / 1000);
    return { limited: true, remainingTime };
  }

  // Block expired, reset
  if (attempt.blockedUntil <= now && attempt.count >= 5) {
    loginAttempts.delete(identifier);
    return { limited: false };
  }

  return { limited: false };
}

/**
 * Record failed login attempt
 */
function recordFailedAttempt(identifier: string): void {
  const attempt = loginAttempts.get(identifier);
  const now = Date.now();

  if (!attempt) {
    loginAttempts.set(identifier, { count: 1, blockedUntil: 0 });
    return;
  }

  attempt.count += 1;

  // Block for 30 seconds after 5 failed attempts
  if (attempt.count >= 5) {
    attempt.blockedUntil = now + 30 * 1000; // 30 seconds
    console.warn(`🔒 SECURITY: Login blocked for identifier after ${attempt.count} failed attempts`);
  }

  loginAttempts.set(identifier, attempt);
}

/**
 * Reset login attempts on successful login
 */
function resetLoginAttempts(identifier: string): void {
  loginAttempts.delete(identifier);
}

/**
 * Get client identifier (in production, use IP address from headers)
 */
function getClientIdentifier(): string {
  // In production, extract from request headers:
  // const ip = headers().get('x-forwarded-for') || headers().get('x-real-ip') || 'unknown';
  // For now, use a fixed identifier (will work per server instance)
  return 'admin-login';
}

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

export async function loginAdmin(prevState: any, formData: FormData) {
  const rawPassword = formData.get('password') as string;

  // Input validation
  if (!rawPassword) {
    return { error: 'Password is required', success: false };
  }

  // Sanitize input
  const password = sanitizeInput(rawPassword);

  // Check rate limiting
  const identifier = getClientIdentifier();
  const rateLimitCheck = isRateLimited(identifier);

  if (rateLimitCheck.limited) {
    return {
      error: `Too many failed attempts. Please try again in ${rateLimitCheck.remainingTime} seconds.`,
      success: false,
      rateLimited: true
    };
  }

  try {
    // Get admin password from environment variable
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      console.error('🔒 SECURITY ERROR: ADMIN_PASSWORD not set in environment variables');
      return { error: 'Server configuration error', success: false };
    }

    // Retrieve admin record from database
    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .eq('username', 'admin')
      .single();

    if (error || !admin) {
      recordFailedAttempt(identifier);
      // Generic error message to prevent user enumeration
      return { error: 'Invalid credentials', triggerOTP: true, success: false };
    }

    // Verify password using bcrypt (database password)
    const isValidDbPassword = await bcrypt.compare(password, admin.password_hash);

    // Also check against environment variable using constant-time comparison
    const isValidEnvPassword = constantTimeCompare(password, adminPassword);

    // Accept either database password OR environment password
    const isValid = isValidDbPassword || isValidEnvPassword;

    if (!isValid) {
      recordFailedAttempt(identifier);
      
      // Add small delay to prevent timing attacks (even with constant-time comparison)
      await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
      
      return {
        error: 'Invalid password. Click "Forgot Password" to receive an OTP.',
        triggerOTP: true,
        success: false
      };
    }

    // Successful login - reset rate limiting
    resetLoginAttempts(identifier);

    // Set session
    await setSession({ id: admin.id, username: admin.username });

    // Log successful login (for security monitoring)
    console.log(`✅ SECURITY: Successful admin login at ${new Date().toISOString()}`);

    return { success: true };

  } catch (error: any) {
    console.error('🔒 SECURITY ERROR: Login exception:', error.message);
    recordFailedAttempt(identifier);
    return { error: 'An error occurred. Please try again.', success: false };
  }
}

export async function sendRecoveryOTP() {
  const adminPhone = process.env.ADMIN_PHONE || '';
  
  // Generate cryptographically secure 6-digit OTP
  const otp = crypto.randomInt(100000, 999999).toString();
  
  // Store OTP with 5-minute expiration
  otpStore.set('admin', {
    otp,
    expires: Date.now() + 5 * 60 * 1000,
    attempts: 0
  });

  console.log(`\n${'='.repeat(60)}`);
  console.log('📱 SMS RECOVERY - OTP SENT');
  console.log(`${'='.repeat(60)}`);
  console.log(`Phone: ${adminPhone}`);
  console.log(`OTP Code: ${otp}`);
  console.log(`Expires: ${new Date(Date.now() + 5 * 60 * 1000).toLocaleString()}`);
  console.log(`${'='.repeat(60)}\n`);

  // TODO: Integrate Twilio for production
  // Uncomment and configure when ready:
  /*
  const twilioClient = require('twilio')(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
  
  await twilioClient.messages.create({
    body: `Your Helal Store admin recovery code is: ${otp}. Valid for 5 minutes.`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: adminPhone
  });
  */

  return {
    success: true,
    message: `OTP sent to ${adminPhone.slice(-4).padStart(adminPhone.length, '*')}`
  };
}

export async function verifyOTP(rawOtp: string) {
  // Sanitize input
  const otp = sanitizeInput(rawOtp);

  // Validate OTP format (6 digits)
  if (!/^\d{6}$/.test(otp)) {
    return { error: 'Invalid OTP format. Must be 6 digits.', success: false };
  }

  const stored = otpStore.get('admin');

  if (!stored) {
    return { error: 'No OTP found. Please request a new one.', success: false };
  }

  if (Date.now() > stored.expires) {
    otpStore.delete('admin');
    return { error: 'OTP expired. Please request a new one.', success: false };
  }

  // Use constant-time comparison for OTP, with a hard attempt cap
  if (!constantTimeCompare(otp, stored.otp)) {
    stored.attempts += 1;
    if (stored.attempts >= MAX_OTP_ATTEMPTS) {
      otpStore.delete('admin');
      return { error: 'Too many wrong codes. Please request a new OTP.', success: false };
    }
    // Add delay to slow brute force
    await new Promise(resolve => setTimeout(resolve, 500));
    return { error: 'Invalid OTP. Please try again.', success: false };
  }

  // OTP is valid - clear it and log in
  otpStore.delete('admin');

  // Retrieve admin to set session
  const { data: admin } = await supabase
    .from('admins')
    .select('*')
    .eq('username', 'admin')
    .single();

  if (admin) {
    await setSession({ id: admin.id, username: admin.username });
    
    // Reset rate limiting on successful OTP verification
    const identifier = getClientIdentifier();
    resetLoginAttempts(identifier);
    
    console.log(`✅ SECURITY: Successful OTP verification at ${new Date().toISOString()}`);
    
    return { success: true };
  }

  return { error: 'Failed to create session', success: false };
}

export async function logoutAdmin() {
  await clearSession();
  console.log(`🔒 SECURITY: Admin logout at ${new Date().toISOString()}`);
}
