import { User, QuizAttempt } from "../types";

const USERS_KEY = 'noor_users';
const CURRENT_USER_KEY = 'noor_current_user';
const ATTEMPTS_KEY = 'noor_attempts';

export const storageService = {
  getUsers: (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveUser: (user: User): void => {
    const users = storageService.getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  updateUser: (updatedUser: User): void => {
    const users = storageService.getUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
    // Update current user session if it's the same user
    const currentUser = storageService.getCurrentUser();
    if (currentUser && currentUser.id === updatedUser.id) {
       localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    }
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser: (user: User | null): void => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  },

  saveAttempt: (userId: string, attempt: QuizAttempt): void => {
    const key = `${ATTEMPTS_KEY}_${userId}`;
    const attempts = storageService.getAttempts(userId);
    attempts.push(attempt);
    localStorage.setItem(key, JSON.stringify(attempts));
  },

  getAttempts: (userId: string): QuizAttempt[] => {
    const key = `${ATTEMPTS_KEY}_${userId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }
};