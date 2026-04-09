import mongoose from 'mongoose';

const settingsSchema = mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true }
});

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
