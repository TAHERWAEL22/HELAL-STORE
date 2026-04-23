const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const adminPhone = process.env.ADMIN_PHONE;

console.log('Environment check:');
console.log('Supabase URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
console.log('Supabase Key:', supabaseKey ? '✅ Set' : '❌ Missing');
console.log('Admin Phone:', adminPhone || '01027935102');

if (!supabaseUrl || !supabaseKey) {
  console.error('\n❌ Missing Supabase credentials in .env.local');
  console.error('Please ensure helal-store/.env.local exists with:');
  console.error('NEXT_PUBLIC_SUPABASE_URL=your_url');
  console.error('NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedAdmin() {
  const username = 'admin';
  const password = '123456';
  const phone = adminPhone || '01027935102';

  console.log('\n🌱 Seeding admin user...');
  console.log('Username:', username);
  console.log('Password:', password);
  console.log('Phone:', phone);

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  console.log('\n🔐 Password hashed successfully');

  // Check if admin exists
  const { data: existingAdmin, error: fetchError } = await supabase
    .from('admins')
    .select('*')
    .eq('username', username)
    .single();

  if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is 'not found'
    console.error('\n❌ Error checking existing admin:', fetchError);
    return;
  }

  if (existingAdmin) {
    console.log('\n⚠️  Admin user already exists. Updating password...');
    const { error: updateError } = await supabase
      .from('admins')
      .update({ password_hash: passwordHash, phone_number: phone })
      .eq('id', existingAdmin.id);
    
    if (updateError) {
      console.error('\n❌ Error updating admin:', updateError);
    } else {
      console.log('\n✅ Admin password updated successfully!');
      console.log('\n📋 Login Credentials:');
      console.log('   URL: http://localhost:3000/admin/login');
      console.log('   Password: 123456');
      console.log('   Recovery Phone: ' + phone);
    }
  } else {
    console.log('\n➕ Creating new admin user...');
    const { error: insertError } = await supabase
      .from('admins')
      .insert([
        {
          username,
          password_hash: passwordHash,
          phone_number: phone,
        },
      ]);

    if (insertError) {
      console.error('\n❌ Error creating admin:', insertError);
    } else {
      console.log('\n✅ Admin user created successfully!');
      console.log('\n📋 Login Credentials:');
      console.log('   URL: http://localhost:3000/admin/login');
      console.log('   Password: 123456');
      console.log('   Recovery Phone: ' + phone);
    }
  }
}

seedAdmin().catch(err => {
  console.error('\n❌ Fatal error:', err);
  process.exit(1);
});
