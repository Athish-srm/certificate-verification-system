import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);        // admin
  const [student, setStudent] = useState(null);  // student/user
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const adminInfo = localStorage.getItem('adminInfo');
    const studentInfo = localStorage.getItem('studentInfo');
    if (adminInfo) setUser(JSON.parse(adminInfo));
    if (studentInfo) setStudent(JSON.parse(studentInfo));
    setLoading(false);
  }, []);

  // Admin login
  const login = async (username, password) => {
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', { username, password });
      setUser(data);
      localStorage.setItem('adminInfo', JSON.stringify(data));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('adminInfo');
  };

  // Student register
  const registerStudent = async (name, email, password, certificateId) => {
    try {
      const { data } = await axios.post('http://localhost:5000/api/users/register', { name, email, password, certificateId });
      setStudent(data);
      localStorage.setItem('studentInfo', JSON.stringify(data));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Registration failed' };
    }
  };

  // Student login
  const loginStudent = async (email, password) => {
    try {
      const { data } = await axios.post('http://localhost:5000/api/users/login', { email, password });
      setStudent(data);
      localStorage.setItem('studentInfo', JSON.stringify(data));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const logoutStudent = () => {
    setStudent(null);
    localStorage.removeItem('studentInfo');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, student, registerStudent, loginStudent, logoutStudent, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
