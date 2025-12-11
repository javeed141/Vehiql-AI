// "use client";
// import React, { useEffect, useState } from "react";
// import { Card } from "./ui/card";
// import Image from "next/image";
// import {  CarIcon, Heart, Loader } from "lucide-react";
// import { Button } from "./ui/button";
// import { CardContent,
// } from "@/components/ui/card";
// import { Badge } from "./ui/badge";
// import { useRouter } from "next/navigation";
// import useFetch from "@/hooks/use-fetch";
// import { getSavedCars, toggleSavedCar } from "@/actions/car-listing";
// import { useAuth } from "@clerk/nextjs";
// import { toast } from "sonner";
// const CarCard = ({ car }) => {
//   const router=useRouter();
//   const {isSignedIn}=useAuth()

//   const [isSaved, setIsSaved] = useState(car.wishlisted);
  
//   const {loading:isToggling,fn:toggleSavedCarFn,data:toggleResult,error:toggleError}=useFetch(toggleSavedCar)
  
  
//   // const handleToggleSave = async (event) => {
    
//   //   event.preventDefault();
//   //   // event.stopPropogation();
//   //   event.stopPropagation();

//   //   if(!isSignedIn)
//   //   { 
//   //     toast.error("Please sign in to save cars");
//   //     router.push("/sign-in");
//   //     return ;
//   //   }

//   //   if(isToggling) return;
//   //   await toggleSavedCarFn(car.id);
//   //   await getSavedCars()
//   // };
//   const handleToggleSave = async (event) => {
//     event.preventDefault();
//     event.stopPropagation();
  
//     if(!isSignedIn){ 
//       toast.error("Please sign in to save cars");
//       router.push("/sign-in");
//       return;
//     }
  
//     if(isToggling) return;
  
//     // Optimistically toggle
//     setIsSaved(prev => !prev);
  
//     try {
//       await toggleSavedCarFn(car.id);
//       await getSavedCars();
//     } catch (err) {
//       // Revert toggle if error occurs
//       setIsSaved(prev => !prev);
//       toast.error("Failed to update favorites");
//     }
//   };
  
//   // useEffect(()=>{
//   //   if(toggleResult?.success && toggleResult.saved !== isSaved)
//   //   {
//   //     setIsSaved(toggleResult.saved);
//   //     toast.success(toggleResult.message);
      
//   //   }
//   // },[toggleResult,isSaved])

//   useEffect(()=>{
//     if(toggleError){
//       toast.error("Failed to update favorites")
//     }
//   },[toggleError ])

//   return (
//     <Card className="relative overflow-hidden shadow-sm hover:shadow-xl transition group py-0">
//     <div className="overflow-hidden flex felx-row h-[270px] w-full ">
//         {car.images && car.images.length > 0 ? (
//           <img
//             src={car.images[0]}
//             alt={car.model}
//             className="w-[400px] h-[240px]   transition-transform duration-300 ease-in-out group-hover:scale-105"
//           />
//         ) : (
//           <div className="w-full h-full flex items-center justify-center bg-gray-200">
//             <CarIcon className="w-24 h-24 text-blue-600 transition-transform duration-300 ease-in-out group-hover:scale-105" />
//           </div>
//         )}
     
//       </div>
       
//         <CardContent>
//           <div className="flex flex-col mb-2">
//           <h3 className="text-lg font-semibold text-gray-900 tracking-tight line-clamp-1">{car.make} {car.model}</h3>
//           <span className="text-blue-600 font-bold"> ${car.price.toLocaleString()}   </span>
//           </div>
//         <div className="text-gray-600 flex items-center mb-2 text-sm" >
//               <span className="m-0">{car.year}</span>
//               <span className="mx-2">{car.transmission}</span>
//               <span className="mx-2">{car.fuelType}</span>
//         </div>

//           <div className="flex flex-row justify-between">
//             <div>
//             <Badge className="" variant="outline">
//               {car.bodyType}
//             </Badge>
//             <Badge className="mx-2 bg-gray-50 text-black" variant="outline">
//               {car.mileage.toLocaleString()}
//             </Badge>
//             <Badge className="mx-2" variant="outline">
//               {car.color}
//             </Badge>
//             </div>
//             <div className="">
//             <Button
//               variant="outline"
//               onClick={(e) => handleToggleSave(e)}
//               disabled={isToggling}
//             >
//               {isToggling ?(
//                 <Loader className="animate-spin"/>
//               ) :  (
//                 <Heart
//                 className={`w-6 h-6 cursor-pointer transition-all duration-200 ${
//                   isSaved ? "fill-red-500 text-red-500" : "text-gray-400"
//                 }`}
//                 strokeWidth={1.5}
//               />
//               )}
//             </Button>

//       </div>

//           </div>
         
          
//         <div className="flex justify-between mb-2 mt-2">
//           <Button
//             className="flex-1"
//             onClick={() => {
//               router.push(`/cars/${car.id}`);
//             }}
//           >
//             View Car
//           </Button>
//         </div>

//         </CardContent>
       

      
//     </Card>
//   );
// };

// export default CarCard;
"use client";
import React, { useState } from "react";
import { Card } from "./ui/card";
import { CarIcon, Heart, Loader } from "lucide-react";
import { Button } from "./ui/button";
import { CardContent } from "@/components/ui/card";
import { Badge } from "./ui/badge";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { toast } from "sonner";
import { toggleSavedCar } from "@/actions/car-listing"; // Must handle add/remove in backend

const CarCard = ({ car }) => {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [isSaved, setIsSaved] = useState(car.wishlisted);
   // initial saved state
  console.log(car.wishlisted)
   const [loading, setLoading] = useState(false);

  const handleToggleSave = async (event) => {
    event.stopPropagation();

    if (!isSignedIn) {
      toast.error("Please sign in to save cars");
      router.push("/sign-in");
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      // Call API with the action based on current state
      const result = await toggleSavedCar(car.id, { action: isSaved ? "remove" : "add" });

      if (result?.success) {
        setIsSaved(!isSaved); // Update heart color after success
        toast.success(result.message || "Favorites updated!");
      } else {
        toast.error(result?.message || "Failed to update favorites");
      }
    } catch (err) {
      toast.error("Failed to update favorites");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="relative overflow-hidden shadow-sm hover:shadow-xl transition group py-0">
      <div className="overflow-hidden flex h-[270px] w-full">
        {car.images && car.images.length > 0 ? (
          <img
            src={car.images[0]}
            alt={car.model}
            className="w-[400px] h-[240px] transition-transform duration-300 ease-in-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <CarIcon className="w-24 h-24 text-blue-600 transition-transform duration-300 ease-in-out group-hover:scale-105" />
          </div>
        )}
      </div>

      <CardContent>
        <div className="flex flex-col mb-2">
          <h3 className="text-lg font-semibold text-gray-900 tracking-tight line-clamp-1">
            {car.make} {car.model}
          </h3>
          <span className="text-blue-600 font-bold">${car.price.toLocaleString()}</span>
        </div>

        <div className="text-gray-600 flex items-center mb-2 text-sm">
          <span>{car.year}</span>
          <span className="mx-2">{car.transmission}</span>
          <span className="mx-2">{car.fuelType}</span>
        </div>

        <div className="flex justify-between items-center mb-2">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{car.bodyType}</Badge>
            <Badge variant="outline" className="bg-gray-50 text-black">
              {car.mileage.toLocaleString()}
            </Badge>
            <Badge variant="outline">{car.color}</Badge>
          </div>

          <Button
            variant="outline"
            onClick={handleToggleSave}
            disabled={loading}
            className="p-2"
          >
            {loading ? (
              <Loader className="animate-spin" />
            ) : (
              <Heart
                className={`w-6 h-6 transition-all duration-200 ${
                  isSaved ? "fill-red-500 text-red-500" : "text-gray-400"
                }`}
                strokeWidth={1.5}
              />
            )}
          </Button>
        </div>

        <Button
          className="w-full mt-2"
          onClick={() => router.push(`/cars/${car.id}`)}
        >
          View Car
        </Button>
      </CardContent>
    </Card>
  );
};

export default CarCard;
