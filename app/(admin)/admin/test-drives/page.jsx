import React from 'react'
import TestDriveList from './_components/test-drive.list'


export const metadata={
    title:"Test Drive | Vehiql Admin",
    description:"Manage Test drive bookings"
}


const TestDrivePage = () => {
  return (
    <div className=' text-shadow-amber-100 mb-1'>TestDrivePage
        <TestDriveList />
    </div>
  )
}

export default TestDrivePage