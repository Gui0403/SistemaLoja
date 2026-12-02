"use client";

import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { Menu, Calendar, ChevronDown, LogOut } from 'lucide-react';

import { useAccount } from './AccountProvider';

const subscribeToDate = () => () => {};
const getDate = () => new Date().toLocaleDateString('pt-BR');
const getServerDate = () => '';

interface NavbarProps {
    title: string;
    sidebarOpen: boolean;
    toggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ title, sidebarOpen, toggleSidebar }) => {
    const currentDate = useSyncExternalStore(subscribeToDate, getDate, getServerDate);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const { account, logout } = useAccount();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");
    const initials = account.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();

    async function handleLogout() {
        if (isSigningOut) return;
        setIsSigningOut(true);
        setLogoutError("");
        try {
            await logout();
        } catch {
            setLogoutError("Não foi possível sair. Tente novamente.");
            setIsSigningOut(false);
        }
    }

    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <header className="h-16 shrink-0 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-40">
            <div className="flex items-center gap-4">
                <button type="button" aria-label="Alternar menu" aria-expanded={sidebarOpen} aria-controls="loja-sidebar" onClick={toggleSidebar} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
                    <Menu size={20} />
                </button>
                <span className="text-sm font-medium text-gray-400">/ {title}</span>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg text-gray-600 text-sm border border-gray-100">
                    <Calendar size={16} />
                    <span>{currentDate || "Carregando..."}</span>
                </div>

                <div className="relative" ref={dropdownRef}>
                    <button
                        type="button"
                        aria-label="Opções da conta"
                        aria-expanded={isProfileOpen}
                        onClick={() => setIsProfileOpen((open) => !open)}
                        className="flex items-center gap-2 pl-4 border-l border-gray-100 hover:opacity-80 transition-opacity"
                    >
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm">
                            {initials}
                        </div>
                        <span className="text-sm font-bold text-gray-700 hidden sm:block">{account.name}</span>
                        <ChevronDown size={14} className={`text-gray-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isProfileOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in zoom-in duration-150">
                            <div className="px-4 py-2 border-b border-gray-50 mb-1">
                                <p className="text-xs text-gray-400 font-medium">Conta atual</p>
                                <p className="text-sm font-bold text-gray-800">{account.email}</p>
                            </div>

                            <div className="border-t border-gray-50 mt-1 pt-1">
                                <button type="button" onClick={handleLogout} disabled={isSigningOut} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">
                                    <LogOut size={16} />
                                    {isSigningOut ? "Saindo…" : "Sair da conta"}
                                </button>
                                {logoutError && <p role="alert" className="px-4 py-2 text-xs text-red-700">{logoutError}</p>}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};
