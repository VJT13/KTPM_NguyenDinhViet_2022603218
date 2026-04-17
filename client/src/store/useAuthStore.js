import { create } from 'zustand';
import authService from '../features/auth/authService';

const user = JSON.parse(localStorage.getItem('user'));

const useAuthStore = create((set) => ({
    user: user ? user : null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',

    register: async (user) => {
        set({ isLoading: true, isError: false });
        try {
            const data = await authService.register(user);
            set({ user: data, isSuccess: true, isLoading: false });
        } catch (error) {
            const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
            set({ message: message, isError: true, isLoading: false, user: null });
        }
    },

    login: async (user) => {
        set({ isLoading: true, isError: false });
        try {
            const data = await authService.login(user); // Updated to use authService
            set({ user: data, isSuccess: true, isLoading: false });
        } catch (error) {
            const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
            set({ message: message, isError: true, isLoading: false, user: null });
        }
    },

    logout: () => {
        authService.logout();
        set({ user: null });
    },

    reset: () => set({ isError: false, isSuccess: false, isLoading: false, message: '' })

}));

export default useAuthStore;
