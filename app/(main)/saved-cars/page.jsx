// "use server";
// import { getSavedCars } from '@/actions/car-listing';
// import { auth } from '@clerk/nextjs/server'
// // import { redirect } from 'next/dist/server/api-utils';
// import { redirect } from "next/navigation";

// import React from 'react'
// import SavedCarsListing from './saved-cars-listing';

// const SavedCars = async() => {
//     const {userId}=await auth();
//     if(!userId) 
//     {
//         redirect("/sign-in?redirect=/saved-cars");
//     }

//     const savedCarsREsults=await getSavedCars()
//   return (
//     <SavedCarsListing data={savedCarsREsults}/>
//   )
// }

// export default SavedCars
// app/(main)/saved-cars/page.tsx
"use server";

import { getSavedCars } from "@/actions/car-listing";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import SavedCarsListing from "./saved-cars-listing";

export default async function SavedCars() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in?redirect=/saved-cars");
  }

  const savedCarsResults = await getSavedCars();

  // ✅ Pass only data (no functions)
  return <SavedCarsListing data={savedCarsResults} />;
}
