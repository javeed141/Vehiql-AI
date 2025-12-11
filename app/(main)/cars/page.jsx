export const dynamic = "force-dynamic"

import { getCarFilters } from '@/actions/car-listing'
import React from 'react'
import CarFiltering from './_components/car-filters'
import CarListing from './_components/car-listing'
import { fillDealer } from '@/actions/exceptions'
import { getDealershipInfo } from '@/actions/settings'

export const metadata={
  title:"Cars | Vehiql",
  description:"Browse and search for your dream car"
}


const CarsPage = async() => {
  // await fillDealer()
  await getDealershipInfo()
  const filtersData=await getCarFilters()
  return (
    <div className='container mx-auto px-4 py-12'>
      <h1 className='mb-8 text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-pink-500 to-red-500'>
        Browse Cars </h1>
      <div className='flex flex-col lg:flex-row gap-8'>
          <div className='w-full lg:w-80 flex-shrink-0'>
          {/* Filtering */}
          <CarFiltering filters={filtersData.data}/>
          </div>
          <div className='flex-1'>
          {/* Listing */}
          <CarListing />
          </div>
      </div>
    </div>
  )
}

export default CarsPage