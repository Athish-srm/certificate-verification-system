import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import Admin from './models/Admin.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('MongoDB connected for seeding');

  const adminExists = await Admin.findOne({ username: 'admin' });
  if (adminExists) {
    console.log('Admin user already exists.');
    process.exit(0);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  await Admin.create({
    username: 'admin',
    password: hashedPassword,
  });

  console.log('Admin user created successfully! Username: admin, Password: password123');
  process.exit(0);
}).catch(err => {
  console.error('Database connection error:', err);
  process.exit(1);
});
