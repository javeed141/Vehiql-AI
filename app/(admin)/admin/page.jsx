import { getDashBoardData } from '@/actions/admin'
import React from 'react'
import DashBoard from './_components/dashboard'



export const metadata={
  title:"DashBoard |  Vehiql Admin",
  description:"Admin dashboard for Vehiql car marketplace"
} 
const AdminPage =async () => {

  const dashboardData=await getDashBoardData()
  return (
    <div>
      <h1>DashBoard</h1>
      <DashBoard initialData={dashboardData}/>
    </div>
  )
}

export default AdminPage