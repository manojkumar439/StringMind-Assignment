import { authAPI } from './api';
import { User } from '@/lib/types';

class AuthManager {
  private static instance: AuthManager;
  private user: User | null = null;
  private token: string | null = null;

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager();
    }
    return AuthManager.instance;
  }

  async login(email: string, password: string): Promise<User> {
    try {
      const response = await authAPI.login({ email, password });
      const { token, user } = response.data;
      
      this.token = token;
      this.user = user;
      
      this.saveToStorage();
      
      return user;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  }

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyName: string;
    companySize: string;
    role: string;
  }): Promise<User> {
    try {
      const response = await authAPI.register(userData);
      const { token, user } = response.data;
      
      this.token = token;
      this.user = user;
      
      this.saveToStorage();
      
      return user;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Registration failed');
    }
  }

  async getProfile(): Promise<User | null> {
    try {
      const response = await authAPI.getProfile();
      this.user = response.data.user || null;
      this.saveToStorage();
      return this.user;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get profile');
    }
  }

  logout(): void {
    this.token = null;
    this.user = null;
     if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
     }
  }

  isAuthenticated(): boolean {
    return !!this.token && !!this.user;
  }

  getToken(): string | null {
    return this.token;
  }

  getUser(): User | null {
    return this.user;
  }

  private saveToStorage(): void {
     if (typeof window === 'undefined') return;
   
    if (this.token) {
      localStorage.setItem('token', this.token);
    }
    if (this.user) {
      localStorage.setItem('user', JSON.stringify(this.user));
    }
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;
    
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (token) {
      this.token = token;
    }
    
    if (userStr) {
      try {
        this.user = JSON.parse(userStr);
      } catch (error) {
        console.error('Failed to parse user from localStorage:', error);
        localStorage.removeItem('user');
      }
    }
  }
}

export const authManager = AuthManager.getInstance();
