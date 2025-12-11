"use client";

import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserButton,
} from "@clerk/nextjs";
import Link from "next/link";
import { Button } from "./ui/button";
import { ArrowLeft, CarFront, Heart, Layout } from "lucide-react";
import Image from "next/image";

export default function HeaderClient({ isAdminPage = false, role }) {
  const isAdmin = role ;

  return (
    <header className="fixed p-3 top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b">
      <nav className="mx-auto px-4 py-2 flex items-center justify-between">
        <Link href={isAdminPage ? "/admin" : "/"} className="flex items-center">
                 <Image src={"/logo.png"} width={200} height={100} alt="vehical logo" className='h-12 w-auto'/>

          {isAdminPage && <span className="ml-2 text-sm">Admin</span>}
        </Link>

        <div className="flex items-center space-x-4">
          {isAdminPage ? (
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft size={18} />
                <span className="hidden md:inline">Back To App</span>
              </Button>
            </Link>
          ) : (
            <SignedIn>
              <Link href="/reservations">
                <Button variant="outline">
                  <CarFront size={18} />
                  <span className="hidden md:inline">My Reservations</span>
                </Button>
              </Link>

              {!isAdmin ? (
                <Link href="/saved-cars">
                  <Button variant="outline">
                    <Heart size={18} />
                    <span>Saved Cars</span>
                  </Button>
                </Link>
              ) : (
                <Link href="/admin">
                  <Button variant="outline">
                    <Layout size={18} />
                    <span className="hidden md:inline">Admin Portal</span>
                  </Button>
                </Link>
              )}
            </SignedIn>
          )}

          <SignedOut>
            <SignInButton forceRedirectUrl="/">
              <Button>Login</Button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </nav>
    </header>
  );
}
