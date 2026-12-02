"use client";

import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';

interface PageLayoutProps {
    title: string;
    children: React.ReactNode;
}

export const PageLayout: React.FC<PageLayoutProps> = ({ title, children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="flex h-dvh w-full bg-[#f8fafc] overflow-hidden">
            <Sidebar isOpen={sidebarOpen} />
            <div className={`flex min-w-0 flex-col flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-20 sm:ml-64' : 'ml-16 sm:ml-20'}`}>
                <Navbar title={title} sidebarOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen((open) => !open)} />
                <main className="flex-1 overflow-y-auto p-4 sm:p-8">
                    <h1 className="text-2xl font-bold text-gray-800 mb-6">{title}</h1>
                    {children}
                </main>
            </div>
        </div>
    );
};
