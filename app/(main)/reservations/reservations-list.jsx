"use client";
import { cancelTestDrive } from '@/actions/test-drive';
import TestDriveCard from '@/components/test-drive-card';
import { Button } from '@/components/ui/button';
import useFetch from '@/hooks/use-fetch';
import Link from 'next/link';
import React from 'react'

const ReservationsList = ({initialData}) => {

    const {
        loading: cancelling,
        fn: cancelBookingFn,
        error: cancelError,
      } = useFetch(cancelTestDrive);

      const handleCancelBooking=async(bookingId)=>{
        await cancelBookingFn(bookingId)
      }


const upComingBookings=initialData?.data?.filter((booking)=>
        ["PENDING","CONFIRMED"].includes(booking.status)
    )

    const pastBookings=initialData?.data?.filter((booking)=>
        ["COMPLETED","CANCELLED","NO_SHOW"].includes(booking.status)
    );

    // console.log(upComingBookings)

        
            if (initialData?.data?.length === 0) {
                return (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="text-gray-400 text-6xl mb-4">📭</div>
                    <h2 className="text-xl font-semibold text-gray-700">No Data Found</h2>
                    <p className="text-gray-500 mt-2">
                      Looks like there’s nothing here right now.
                    </p>
                    <Button variant="default" asChild>
          <Link href="/cars">Browse Cars</Link>
        </Button>
                  </div>
                );
              }
        


  return (
    <div className='space-y-6'>

    <div>
        <h2 className='text-2xl font-bold mb-4'>Upcoming Test Drives</h2>
        {
            upComingBookings.length===0 ?(
                <p>No Upcoming Test Drives</p>
            )
            :
            (
                <div>
                    {
                        upComingBookings.map(booking=>(
                            <TestDriveCard 
                                key={booking.id}
                                booking={booking}
                                onCancel={handleCancelBooking}
                                isCancelling={cancelling}
                                showActions
                            />
                        ))
                    }
                </div>
            )
        }
    </div>

{/* past */}
{pastBookings.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Past Test Drives</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pastBookings.map((booking) => (
              <TestDriveCard
                key={booking.id}
                booking={booking}
                showActions={false}
                isPast
              />
            ))}
                </div>
        </div>
      )}

    </div>
  )
}

export default ReservationsList