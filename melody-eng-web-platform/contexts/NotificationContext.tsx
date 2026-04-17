"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type NotificationType = "info" | "success" | "warning" | "error";

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: NotificationType;
    isRead: boolean;
    createdAt: string;
}

interface NotificationContextType {
    notifications: Notification[];
    unreadCount: number;
    addNotification: (title: string, message: string, type?: NotificationType) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    // Load from local storage on mount
    useEffect(() => {
        const saved = localStorage.getItem("tunetrek-notifications");
        if (saved) {
            try {
                setNotifications(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse notifications", e);
            }
        } else {
            // Add a welcome notification if empty
            addNotification("Welcome back!", "Check out the new songs added this week.", "info");
        }
    }, []);

    // Save to local storage on change
    useEffect(() => {
        localStorage.setItem("tunetrek-notifications", JSON.stringify(notifications));
    }, [notifications]);

    const addNotification = (title: string, message: string, type: NotificationType = "info") => {
        const newNotif: Notification = {
            id: Date.now().toString(),
            title,
            message,
            type,
            isRead: false,
            createdAt: new Date().toISOString(),
        };
        setNotifications((prev) => [newNotif, ...prev]);
    };

    const markAsRead = (id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
    };

    const markAllAsRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    };

    const clearAll = () => {
        setNotifications([]);
    };

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                addNotification,
                markAsRead,
                markAllAsRead,
                clearAll,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error("useNotifications must be used within a NotificationProvider");
    }
    return context;
}
