import { getAdmin } from '@/actions/admin'
import Header from '@/components/HeaderServer'
import SideBar from '@/app/SideBar' 
import { notFound } from 'next/navigation'
import React from 'react'


export const metadata = {
  title: "Cars | Vehiql Admin",
  description: "Manage cars in your marketplace",
};

const page = async ({ children }) => {
  const admin = await getAdmin()
  if (!admin.authorized) return notFound();

  return (
    <div className="flex flex-col h-screen">
    {/* Header at the top */}
    <Header isAdminPage={true} />
  
    {/* Main area: sidebar + content */}
    <div className="flex flex-1 justify-between">
      {/* Sidebar */}
      <div className=" border-r border-gray-300 bg-white">
        <SideBar />
      </div>
  
      {/* Children/content */}
      <main className="flex-1 p-6 ">
        {children}
      </main>
    </div>
  </div>
  
  
  )
}

export default page
