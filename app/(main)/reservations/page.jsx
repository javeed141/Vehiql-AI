import { getUserTestDrive } from '@/actions/test-drive'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import React from 'react'
import ReservationsList from './reservations-list'

export const metadata={
    title:"My Reservations | Vehiql",
    description:"Manage your test drive reservations"
}


const ReservationsPage = async() => {
    const {userId}=await auth()

    if(!userId)
        redirect("/sign-in?redirect=/reservations")
    const reservationsResult=await getUserTestDrive();
    console.log(reservationsResult)

  return (
    <div>
        <h1>Your Reservations</h1>
        <ReservationsList initialData={reservationsResult}/>
    </div>
  )
}

export default ReservationsPage