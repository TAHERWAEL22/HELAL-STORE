# 📱 Twilio SMS Setup Guide

This guide shows you how to enable real SMS messages for the admin password recovery feature.

## Current Setup (Development)

Right now, OTP codes are displayed in the server console. This is perfect for development and testing.

When you request an OTP, you'll see:
```
============================================================
📱 SMS RECOVERY - OTP SENT
============================================================
Phone: <admin-phone>
OTP Code: 123456
Expires: 2/14/2026, 3:45:00 PM
============================================================
```

## Production Setup (Real SMS)

To send actual SMS messages to the phone number `<admin-phone>`, follow these steps:

### Step 1: Create Twilio Account

1. Go to [Twilio.com](https://www.twilio.com/)
2. Click "Sign Up" (free trial available)
3. Verify your email and phone number
4. Complete the onboarding

### Step 2: Get Your Credentials

1. Go to Twilio Console Dashboard
2. Find these values:
   - **Account SID** (starts with "AC...")
   - **Auth Token** (click to reveal)
3. Get a phone number:
   - Go to Phone Numbers → Manage → Buy a number
   - Choose a number with SMS capability
   - Note: Free trial gives you one number

### Step 3: Configure Environment Variables

Edit `helal-store/.env.local` and add:

```env
# Existing variables...
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
ADMIN_PHONE=<admin-phone>
JWT_SECRET=your_secret

# Add these Twilio variables:
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

**Important**: 
- `TWILIO_PHONE_NUMBER` is YOUR Twilio number (the one you bought)
- `ADMIN_PHONE` is the recipient (<admin-phone>)
- Make sure `ADMIN_PHONE` is in international format: `<admin-phone-international>`

### Step 4: Update the Code

Open `helal-store/src/app/actions/auth.ts` and find the `sendRecoveryOTP()` function.

**Find this section** (around line 50):

```typescript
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
```

**Uncomment it** to look like this:

```typescript
  // Integrate Twilio for production
  const twilioClient = require('twilio')(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
  
  await twilioClient.messages.create({
    body: `Your Helal Store admin recovery code is: ${otp}. Valid for 5 minutes.`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: adminPhone
  });
```

### Step 5: Install Twilio SDK (if needed)

The Twilio SDK should already be installed, but if you get errors, run:

```bash
cd helal-store
npm install twilio
```

### Step 6: Test It

1. Restart your server:
   ```bash
   npm run dev
   ```

2. Go to login page: `http://localhost:3000/admin/login`

3. Enter wrong password

4. Click "Forgot Password?"

5. Check your phone (<admin-phone>) for SMS

6. Enter the OTP code

7. ✅ You should be logged in!

## Phone Number Format

Make sure the admin phone is in international format:

```env
# ❌ Wrong
ADMIN_PHONE=<admin-phone>

# ✅ Correct
ADMIN_PHONE=<admin-phone-international>
```

Egypt country code is `+20`, so:
- `<admin-phone>` becomes `<admin-phone-international>`

## Twilio Free Trial Limitations

With a free trial account:
- ✅ You get $15 credit
- ✅ Can send SMS to verified numbers
- ⚠️ Must verify recipient phone numbers first
- ⚠️ Messages include "Sent from a Twilio trial account"

To verify the admin phone:
1. Go to Twilio Console
2. Phone Numbers → Manage → Verified Caller IDs
3. Add `<admin-phone-international>`
4. Twilio will send a verification code
5. Enter the code to verify

## Upgrade to Production

For production use (no trial limitations):
1. Upgrade your Twilio account (add payment method)
2. No need to verify recipient numbers
3. No trial message in SMS
4. Pay-as-you-go pricing (very cheap)

**Pricing**: ~$0.0075 per SMS (less than 1 cent)

## Testing Without Real SMS

If you want to test without Twilio:
1. Keep the code commented
2. OTP will show in server console
3. Perfect for development

## Troubleshooting

### Error: "Cannot find module 'twilio'"
**Solution**: 
```bash
cd helal-store
npm install twilio
```

### Error: "Invalid phone number"
**Solution**: Use international format `<admin-phone-international>`

### Error: "Unable to create record"
**Solution**: 
1. Verify the recipient phone in Twilio Console (free trial)
2. Or upgrade to paid account

### SMS not received
**Solution**:
1. Check Twilio Console → Logs → Messaging
2. Verify phone number format
3. Check if phone is verified (free trial)
4. Ensure phone can receive SMS

### Error: "Authentication failed"
**Solution**:
1. Double-check Account SID and Auth Token
2. Make sure no extra spaces in `.env.local`
3. Restart the server after changing env variables

## Alternative: Use Console Logging

If you don't want to set up Twilio, the current console logging works great:

**Pros**:
- ✅ Free
- ✅ No setup required
- ✅ Perfect for development
- ✅ Instant (no SMS delays)

**Cons**:
- ❌ Need access to server console
- ❌ Not suitable for production
- ❌ Can't recover remotely

## Security Best Practices

1. **Never commit credentials**: Keep `.env.local` in `.gitignore`
2. **Use environment variables**: Don't hardcode credentials
3. **Rotate tokens**: Change Auth Token periodically
4. **Monitor usage**: Check Twilio Console for unusual activity
5. **Set spending limits**: Configure alerts in Twilio

## Cost Estimation

For a small clothing store:
- Average: 1-2 OTP requests per month
- Cost: ~$0.01-0.02 per month
- Essentially free!

## Summary

1. ✅ Create Twilio account (free trial)
2. ✅ Get Account SID, Auth Token, Phone Number
3. ✅ Add to `.env.local`
4. ✅ Uncomment Twilio code in `auth.ts`
5. ✅ Format admin phone: `<admin-phone-international>`
6. ✅ Verify phone (free trial only)
7. ✅ Test the OTP flow

**That's it! You now have real SMS recovery for your admin panel. 📱**
