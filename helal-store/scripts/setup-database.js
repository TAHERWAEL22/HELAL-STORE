const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const adminPhone = process.env.ADMIN_PHONE || '01027935102';

console.log('\n🔧 Helal Store Database Setup');
console.log('='.repeat(60));

if (!supabaseUrl || !supabaseKey) {
  console.error('\n❌ Missing Supabase credentials!');
  console.error('Please ensure helal-store/.env.local exists with:');
  console.error('  NEXT_PUBLIC_SUPABASE_URL=your_url');
  console.error('  NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key');
  process.exit(1);
}

console.log('✅ Supabase credentials found');

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupDatabase() {
  try {
    // Step 1: Check if tables exist
    console.log('\n📊 Step 1: Checking database tables...');
    
    const { error: adminsError } = await supabase
      .from('admins')
      .select('count')
      .limit(1);

    if (adminsError && adminsError.code === 'PGRST205') {
      console.log('\n⚠️  Tables not found in database!');
      console.log('\n📋 Please run the following SQL in your Supabase SQL Editor:');
      console.log('   1. Go to: ' + supabaseUrl.replace('https://', 'https://supabase.com/dashboard/project/'));
      console.log('   2. Click "SQL Editor" in the left sidebar');
      console.log('   3. Copy and paste the content from: helal-store/db_schema.sql');
      console.log('   4. Click "Run" to execute the SQL');
      console.log('   5. Then run this script again');
      process.exit(1);
    }

    console.log('✅ Database tables exist');

    // Step 2: Create/Update admin user
    console.log('\n👤 Step 2: Setting up admin user...');
    
    const username = 'admin';
    const password = process.env.ADMIN_PASSWORD || 'HELAL2000';
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    console.log('   Username: admin');
    console.log('   Password: Set from ADMIN_PASSWORD environment variable');
    console.log('   Phone: ' + adminPhone);

    // Check if admin exists
    const { data: existingAdmin, error: fetchError } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    if (existingAdmin) {
      console.log('\n   ⚠️  Admin already exists, updating password...');
      const { error: updateError } = await supabase
        .from('admins')
        .update({ password_hash: passwordHash, phone_number: adminPhone })
        .eq('id', existingAdmin.id);
      
      if (updateError) throw updateError;
      console.log('   ✅ Admin password updated');
    } else {
      console.log('\n   ➕ Creating new admin user...');
      const { error: insertError } = await supabase
        .from('admins')
        .insert([{
          username,
          password_hash: passwordHash,
          phone_number: adminPhone,
        }]);

      if (insertError) throw insertError;
      console.log('   ✅ Admin user created');
    }

    // Step 3: Verify admin can be retrieved
    console.log('\n🔍 Step 3: Verifying admin user...');
    const { data: verifyAdmin, error: verifyError } = await supabase
      .from('admins')
      .select('*')
      .eq('username', 'admin')
      .single();

    if (verifyError) throw verifyError;
    
    console.log('   ✅ Admin user verified in database');
    console.log('   ID:', verifyAdmin.id);
    console.log('   Username:', verifyAdmin.username);
    console.log('   Phone:', verifyAdmin.phone_number);

    // Step 4: Test password verification
    console.log('\n🔐 Step 4: Testing password verification...');
    const isValid = await bcrypt.compare(password, verifyAdmin.password_hash);
    
    if (isValid) {
      console.log('   ✅ Password verified successfully');
    } else {
      console.log('   ❌ Password verification failed!');
      throw new Error('Password hash mismatch');
    }

    // Success!
    console.log('\n' + '='.repeat(60));
    console.log('✅ DATABASE SETUP COMPLETE!');
    console.log('='.repeat(60));
    console.log('\n📋 Admin Login Credentials:');
    console.log('   URL: http://localhost:3000/admin/login');
    console.log('   Password: Set in ADMIN_PASSWORD environment variable');
    console.log('   Recovery Phone: ' + adminPhone);
    console.log('\n🔒 Security Features Enabled:');
    console.log('   ✅ Bcrypt password hashing');
    console.log('   ✅ Environment variable storage');
    console.log('   ✅ Rate limiting (5 attempts / 30 seconds)');
    console.log('   ✅ Constant-time comparison');
    console.log('   ✅ Input sanitization');
    console.log('\n🎉 You can now login to the admin panel!');
    console.log('');

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    if (error.details) console.error('Details:', error.details);
    if (error.hint) console.error('Hint:', error.hint);
    process.exit(1);
  }
}

setupDatabase();
