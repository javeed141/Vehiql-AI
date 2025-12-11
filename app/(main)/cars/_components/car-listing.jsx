"use client";
import { getCars } from '@/actions/car-listing';
import useFetch from '@/hooks/use-fetch';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import CarListingsLoading from './cars-listing-loading';
import {  Heart, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import CarCard from '@/components/car-card';
// const CarCard = ({ car }) => {
//   const router = useRouter()
//   const [isSaved, setIsSaved] = useState(car.wishlisted);

//   return (
//     <Card className="relative overflow-hidden shadow-sm hover:shadow-lg transition rounded-2xl">
//       {/* Image Section */}
//       <div className="relative w-200 h-85 overflow-hidden bg-gray-100 rounded-t-2xl">
//   {car.images && car.images.length > 0 ? (
//     <img
//       src={car.images[0]}
//       alt={car.model}
//       className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-in-out hover:scale-105"
//     />
//   ) : (
//     <div className="flex items-center justify-center w-full h-full">
//       <CarIcon className="w-20 h-20 text-blue-600" />
//     </div>
//   )}
// </div>


//       {/* Content Section */}
//       <CardContent className="p-4">
//         {/* Title & Price */}
//         <div className="flex justify-between items-start mb-2">
//           <h3 className="text-lg font-semibold text-gray-900 tracking-tight line-clamp-1">
//             {car.make} {car.model}
//           </h3>
//           <span className="text-blue-600 font-bold">
//             ${car.price.toLocaleString()}
//           </span>
//         </div>

//         {/* Details */}
//         <div className="text-gray-600 flex flex-wrap gap-x-3 mb-3 text-sm">
//           <span>{car.year}</span>
//           <span>{car.transmission}</span>
//           <span>{car.fuelType}</span>
//         </div>

//         {/* Badges & Heart */}
//         <div className="flex justify-between items-center mb-4">
//           <div className="flex flex-wrap gap-2">
//             <Badge variant="outline">{car.bodyType}</Badge>
//             <Badge variant="outline">{car.mileage.toLocaleString()} km</Badge>
//             <Badge variant="outline">{car.color}</Badge>
//           </div>
//           <Heart
//             onClick={() => setIsSaved(!isSaved)}
//             className={`w-6 h-6 cursor-pointer transition ${
//               isSaved ? "fill-red-500 text-red-500" : "text-gray-400"
//             }`}
//             strokeWidth={1.5}
//           />
//         </div>

//         {/* View Button */}
//         <Button
//           className="w-full"
//           onClick={() => {
//             const params = new URLSearchParams();
//             if (car.bodyType) params.set("bodyType", car.bodyType);
//             if (car.make) params.set("make", car.make);
//             if (car.model) params.set("model", car.model);
//             router.push(`/car?${params.toString()}`);
//           }}
//         >
//           View Car
//         </Button>
//       </CardContent>
//     </Card>
//   )
// }
const CarListing = () => {

  const searchParams=useSearchParams()
  const router=useRouter()
  const [currentPage,setCurrentPage]=useState(1);
  const limit=6;
  const search=searchParams.get("search") || "";
  const make=searchParams.get("make") ||"";
  const bodyType=searchParams.get("bodyType") || "";
  const fuelType=searchParams.get("fuelType") || "";
  const transmission=searchParams.get("transmission") || ""
  const minPrice=searchParams.get("minPrice") || 0;
  const maxPrice=searchParams.get("maxPrice") || Number.MAX_SAFE_INTEGER;
  const sortBy=searchParams.get("sortBy") || "newest";
  const page=parseInt(searchParams.get("page") || "1")


useEffect(()=>{
  fetchCars({search,make,bodyType,fuelType,transmission,minPrice,maxPrice,sortBy,page,limit})

},[    search,make,bodyType,fuelType,transmission,minPrice,maxPrice,page,limit])

  const {loading,data:result,error,fn:fetchCars}=useFetch(getCars)

// console.log(result)

 if(loading && !result)
 {
  return <CarListingsLoading />
 }

 if(!result || !result.data)
 {
  return null;
 }

  const {data:cars,pagination}=result

  if(error || (!result && !result.success))
  {
   return ( <Alert variant=" destructive">
    <Info />
    <AlertTitle>Error</AlertTitle>
    <AlertDescription>
      Failed to Load cars.Please Try again later
    </AlertDescription>
  </Alert>)
  }


  if(cars.length===0)
  {
    return (
      <div className="flex justify-center items-center min-h-[60vh] px-4">
      <div className="max-w-md text-center bg-white shadow-lg rounded-2xl p-8">
        <Info className="mx-auto mb-4 h-10 w-10 text-gray-500" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          No Cars Found
        </h3>
        <p className="text-gray-600 mb-6">
          We couldn’t find any cars matching your search criteria. 
          Try adjusting your filters.
        </p>
        <Button asChild>
          <Link href="/cars" className="w-full">
            Clear All Filters
          </Link>
        </Button>
      </div>
    </div>
    
    )

  }
  return (
    <div>
     <div>
      <p>Showing</p>
    <span>{(page-1)* limit+1} -{Math.min(page*limit,pagination.total)}   </span>{" "}
    of <span className='font-medium'>{pagination.total}</span>
     </div>
     <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
    {cars.map(car =>(<CarCard key={car.id} car={car}/>))}  
    </div>
    </div>
  )

}

export default CarListing

    // fetchCars({search,make,bodyType,fuelType,transmission,minPrice,maxPrice,sortBy,page,limit})

