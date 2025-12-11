"use client";
import CarCard from '@/components/car-card'
import { Inbox } from 'lucide-react'
import { useRouter } from 'next/navigation';
import React from 'react'

const SavedCarsListing = ({data}) => {
  const router=useRouter()
    if (!data?.data || data?.data.length === 0) {
        return (
          <div className="flex flex-col items-center justify-center h-[400px] w-full bg-gray-50 rounded-2xl border border-dashed border-gray-300">
            <Inbox className="w-16 h-16 mb-4 text-gray-400" />
            <h3 className="text-2xl font-bold text-gray-700">No Cars Available</h3>
            <p className="mt-2 text-gray-500 max-w-md text-center">
              We couldn’t find any cars matching your search. Try changing your filters 
              or check back later when more cars are added.
            </p>
            <button
              onClick={() => router.push("/cars")}
              className="mt-6 px-6 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
            >
              Browse All Cars
            </button>
          </div>
        )
      }

  return (
    <div className='grid grid-cols-3 md:grid-cols:2 space-x-2'>
        {data.data.map(car=>(
            <CarCard key={car.id} car={{...car,wishlisted:true}}/>
        ))}
    </div>
  )
}

export default SavedCarsListing