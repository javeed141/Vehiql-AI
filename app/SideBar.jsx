"use client";
import { cn } from '@/lib/utils';
import { Calendar, Car, Cog, LayoutDashboardIcon, Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react'

const routes = [
    {
      label: "Dashboard",
      icon:LayoutDashboardIcon,
      href: "/admin",
    },
    {
      label: "Cars",
      icon: Car,
      href: "/admin/cars",
    },
    {
      label: "Test Drives",
      icon: Calendar,
      href: "/admin/test-drives",
    },
    {
      label: "Settings",
      icon: Cog,
      href: "/admin/settings",
    },
  ];

  const SideBar = () => {
    const pathname = usePathname();
  
    return  ( 
   <>
        <div className="hidden md:flex h-screen  w-64 border-gray-300  flex-col bg-white shadow-sm">
          <div className=" p-4 text-lg font-semibold text-gray-800 tracking-wide">
            Admin Panel
          </div>
    
          <nav className="flex flex-col mt-2">
            {routes.map((route) => {
    
              return (
                <Link
                  href={route.href}
                  key={route.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-md mx-2 mb-1 transition-all duration-200",
                    "hover:bg-blue-50 hover:text-blue-600",
                    pathname===route.href 
                      ? "bg-blue-100 text-blue-700 font-medium"
                      : "text-gray-700"
                  )}
                >
                  <route.icon size={20} />
                  <span className="text-sm">{route.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        {/* Mobile Version */}
         {/* Mobile Bottom Tabs */}
      <div className="md:hidden  fixed bottom-0 left-0 right-0 z-50 bg-white border-t flex justify-around items-center h-16">
        {routes.map((route) => (
          <Link
            key={route.href}
            href={route.href}
            className={cn(
              "flex flex-col items-center justify-center text-slate-500 text-xs font-medium transition-all",
              pathname === route.href ? "text-blue-700" : "",
              "py-1 flex-1"
            )}
          >
            <route.icon
              className={cn(
                "h-6 w-6 mb-1",
                pathname === route.href ? "text-blue-700" : "text-slate-500"
              )}
            />
            {route.label}
          </Link>
        ))}
      </div>

    </>
    )
    };

export default SideBar