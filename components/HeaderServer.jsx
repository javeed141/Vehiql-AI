// "use client"
// import {
//     ClerkProvider,
//     SignInButton,
//     SignUpButton,
//     SignedIn,
//     SignedOut,
//     UserButton,
//     useUser
//   } from '@clerk/nextjs'
// import { ArrowLeft, CarFront, Heart, Layout } from 'lucide-react';
// import Image from 'next/image'
// import Link from 'next/link';
// import React from 'react'
// import { Button } from './ui/button';
// import { checkUser } from '@/lib/checkUser';

// const Header =async ({isAdminPage=false}) => {

// //     const user=await checkUser()
// //    const isAdmin=user?.role==="ADMIN"; 
// const { user, isLoaded } = useUser();

// if (!isLoaded) return null; // wait until Clerk finishes

// const role = user?.publicMetadata?.role; // you can set this in Clerk dashboard or API
// const isAdmin = role === "ADMIN";
//    console.log(isAdmin)
//   return (
//     <header className='fixed  p-3 top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b mb-0'>

//         <nav className="mx-auto px-4 py-2 flex items-center justify-between">
//         <Link href={isAdminPage ? "/admin":"/"} className='flex flex-row justify-between'>
//             <Image src={"/logo.png"} width={200} height={100} alt="vehical logo" className='h-12 w-auto'/>
//             {isAdminPage && <span>admin</span>}
//         </Link>

//         <div className="flex items-center  justify-between space-x-4">
//         {
//             isAdminPage ?
//             <>
//             <Link href={"/"} >
//             <Button variant='outline'>
//                 <ArrowLeft size={18}/>
//                 <span className="hidden md:inline">Back To App</span>
//             </Button>
//             </Link>
//              </> 
//             :
//             (
//                 <SignedIn>
        
//                 <Link href={"/reservations"} >
//                 <Button variant='outline'>
//                     <CarFront size={18}/>
//                     <span className="hidden md:inline">My Reservations</span>
//                 </Button>
//                 </Link>

//         {   !isAdmin ? 
//                ( <Link href={"/saved-cars"}>
//                     <Button varaint="outline">
//                     <Heart size={18}/>
//                     <span>Saved Cars</span>
//                     </Button>
//                 </Link>)
           
//               :  (   
                    
//                         <Link href={"/admin"} >
//                         <Button variant='outline'>
//                             <Layout size={18}/>
//                             <span className="hidden md:inline">Admin Portal</span>
//                         </Button>
//                     </Link>
                    
                
//             )
//         }
//         </SignedIn>
//             )
//         }
       
       
//         <SignedOut >
//         <SignInButton forceRedirectUrl="/" >
//         <Button>Login</Button>
//         </SignInButton> 

//         </SignedOut> 

//          <SignedIn>
//             <UserButton />
//         </SignedIn>
//         </div>
        
//         </nav>


//     </header>
    
//   )
// }

// export default Header


// app/components/HeaderServer.tsx
"use server";
import { checkUser } from "@/lib/checkUser";
import HeaderClient from "./HeaderClient";

export default async function HeaderServer({ isAdminPage = false }) {
  const user = await checkUser();  

  const role = user?.role==="ADMIN" // fallback if not admin
  console.log("from database: ",role);
  return <HeaderClient isAdminPage={isAdminPage} role={role} />;
}
