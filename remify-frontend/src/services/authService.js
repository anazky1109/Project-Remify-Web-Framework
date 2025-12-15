/**
 * Authentication Service
 * Handles authentication logic with backend
 */
import axios from "axios";
import { API_ENDPOINTS } from "../config/api.config";

export const authService = {
  /**
   * Register new user
   */
  async register(username, email, password, full_name) {
    try {
      const response = await axios.post(`${API_ENDPOINTS.auth}/register`, {
        username,
        email,
        password,
        full_name,
      });

      return {
        success: response.data.success,
        message: response.data.message,
        userId: response.data.userId,
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Registration failed",
      };
    }
  },

  /**
   * Login user dengan username dan password
   */
  async login(username, password) {
    try {
      const response = await axios.post(`${API_ENDPOINTS.auth}/login`, {
        username,
        password,
      });

      if (response.data.token && response.data.user) {
        // Simpan token dan user data ke localStorage
        localStorage.setItem("auth_token", response.data.token);
        localStorage.setItem("user_data", JSON.stringify(response.data.user));
        
        return {
          success: true,
          token: response.data.token,
          user: response.data.user,
        };
      }

      return {
        success: false,
        message: "Login failed",
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Invalid username/password or server error",
      };
    }
  },

  /**
   * Logout user
   */
  logout() {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_data");
  },

  /**
   * Get stored auth token
   */
  getToken() {
    return localStorage.getItem("auth_token");
  },

  /**
   * Get user data
   */
  getUser() {
    const userData = localStorage.getItem("user_data");
    return userData ? JSON.parse(userData) : null;
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!this.getToken();
  },

  /**
   * Verify token dengan server
   */
  async verifyToken(token = null) {
    try {
      const authToken = token || this.getToken();
      
      if (!authToken) {
        return false;
      }

      const response = await axios.post(
        `${API_ENDPOINTS.auth}/verify`,
        {},
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return response.data.valid || false;
    } catch (error) {
      return false;
    }
  },
};

export default authService;
