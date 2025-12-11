"use client";
import { toggleSavedCar } from "@/actions/car-listing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import useFetch from "@/hooks/use-fetch";
import { formatCurrenct } from "@/lib/helpers";
import { SignedIn, useAuth } from "@clerk/nextjs";
import {
  Calendar1,
  Car,
  CarIcon,
  Currency,
  Fuel,
  Gauge,
  Heart,
  LocateFixed,
  MessageSquare,
  Share2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import EMICalculator from "./emi-calculator";
import EmiCalculator from "./emi-calculator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";

const CarDetails = ({ car, testDriveInfo }) => {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [isSaved, setIsSaved] = useState(car.wishlisted);
  const [isWishlisted, setIswishlisted] = useState(car.wishlisted);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const {
    loading: savingCar,
    fn: toggleSavedCarFn,
    data: toggleResult,
    error: toggleError,
  } = useFetch(toggleSavedCar);

  useEffect(() => {
    if (toggleError?.success && toggleResult.saved !== isSaved) {
      setIswishlisted(toggleResult.saved);
      toast.success(toggleResult.message);
    }
  }, [toggleResult, isSaved]);

  useEffect(() => {
    if (toggleError) {
      toast.error("Failed to update favorites");
    }
  }, [toggleError]);

  const handleSaveCar = async () => {
    if (!isSignedIn) {
      toast.error("Please sign in to continue");
      router.push("/sign-in");
      return;
    }
    if (savingCar) return;

    await toggleSavedCarFn(car.id);
    setIswishlisted(!isWishlisted);
    setIsSaved(!isSaved);
  };

  // const copyToClipboard=()=>{
  //   navigator.clipboard.writeText(window.location.href);
  //   toast.success("Link Copied to Clipboard")
  // }
  //   const handleShare=()=>{
  //     if(navigator.share)
  //     {
  //       navigator.share({
  //         title:`${car.year} ${car.make} ${car.model}`,
  //         text:`Check out this ${car.year} ${car.make} ${car.model} onVehiql`,
  //         url:window.location.href,
  //       })
  //       .catch((error)=>{
  //         console.log("Error Sharing",error);
  //         copyToClipboard()
  //       });
  //     }
  //     else
  //     {
  //       copyToClipboard();
  //     }
  //   }
  const handleShare = () => {
    const router = useRouter();

    if (navigator.share) {
      navigator
        .share({
          title: `${car.year} ${car.make} ${car.model}`,
          text: `Check out this ${car.year} ${car.make} ${car.model} on Vehiql!`,
          url: window.location.href,
        })
        .catch((error) => {
          console.log("Error sharing", error);
          copyToClipboard();
        });
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard");
    console.log("navigator.share supported?", !!navigator.share);
  };

  const handleBookTestDrive = () => {
    if (!isSignedIn) {
      toast.error("Plase sign in to this page");
      router.push("/sign-in");
      return;
    }
    router.push(`/test-drive/${car.id}`);
  };

  return (
    <div className="max-w-6xl mx-auto p-2 grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Left: Image gallery */}
      <div className="flex flex-col">
        {/* Main Image */}
        <div className="ml-0 mr-3 relative w-[550px] h-[500px] bg-gray-100 rounded-lg overflow-hidden shadow-md flex items-center justify-center">
          {car.images && car.images.length > 0 ? (
            <img
              src={car.images[currentImageIndex]}
              alt={`${car.year} ${car.make} ${car.model}`}
              className="w-full h-full object-fit"
            />
          ) : (
            <CarIcon className="w-20 h-20 text-gray-400" />
          )}
        </div>

        {/* Thumbnails */}
        {car.images && car.images.length > 1 && (
          <div className="flex gap-3 mt-4 ">
            {car.images.map((image, index) => (
              <div
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`rounded-md cursor-pointer border-2 transition-all duration-200 ${
                  index === currentImageIndex
                    ? "border-blue-600"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={image}
                  alt={`${car.year} ${car.make} ${car.model}`}
                  className="w-24 h-20 object-cover rounded-md"
                />
              </div>
            ))}
          </div>
        )}
        <div>
          <Button
            variant="outline"
            className={`flex items-center gap-2 flex-1 ${
              isWishlisted ? "text-red-500" : ""
            }`}
            onClick={handleSaveCar}
            disabled={savingCar}
          >
            <Heart
              className={`h-5 w-5 ${isWishlisted ? "fill-red-500" : ""}`}
            />
            {isWishlisted ? "Saved" : "Save"}
          </Button>
          <Button
            variant="outline"
            className={"flex items-center gap-2 flex-1"}
            onClick={handleShare}
          >
            <Share2 className="h-5 w-5" />
            Share
          </Button>
        </div>
      </div>

      <div>
        <div>
          <Badge className="mb-2">{car.bodyType}</Badge>
        </div>
        <h1>
          {car.year} {car.make} {car.model}
        </h1>
        <div className="text-2xl font-bold text-blue-600">
          {formatCurrenct(car.price)}
        </div>
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 my-6">
          <div className="flex items-center gap-2">
            <Gauge className="text-gray-500 h-5 w-5" />
            <span>{car.mileage.toLocaleString()} miles</span>
          </div>
          <div className="flex items-center gap-2">
            <Fuel className="text-gray-500 h-5 w-5" />
            <span>{car.fuelType}</span>
          </div>
          <div className="flex items-center gap-2">
            <Car className="text-gray-500 h-5 w-5" />
            <span>{car.transmission}</span>
          </div>
        </div>

        <Dialog>
          <DialogTrigger className="w-full text-start">
            <Card className="pt-5">
              <CardContent>
                <div className="flex items-center gap-2 text-lg font-medium mb-2">
                  <Currency className="h-5 w-5 text-blue-600" />
                  <h3>EMI Calculator</h3>
                </div>
                <div className="text-sm text-gray-600">
                  Estimated Monthly Payment:{" "}
                  <span className="font-bold text-gray-900">
                    {formatCurrenct(car.price / 60)}
                  </span>{" "}
                  for 60 months
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  *Based on $0 down payment and 4.5% interest rate
                </div>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Vehiql Car Loan Calculator</DialogTitle>
              <EmiCalculator price={car.price} />{" "}
              {(car.status === "SOLD" || car.status === "UNAVAILABLE") && (
                <Alert variant="destructive">
                  <AlertTitle className="capitalize">
                    This car is {car.status.toLowerCase()}
                  </AlertTitle>
                  <AlertDescription>Please check again later.</AlertDescription>
                </Alert>
              )}
            </DialogHeader>
          </DialogContent>
        </Dialog>
        {/* Request More Info */}
        <Card className="my-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-lg font-medium mb-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <h3>Have Questions?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Our representatives are available to answer all your queries about
              this vehicle.
            </p>
            <a href="mailto:help@vehiql.in">
              <Button variant="outline" className="w-full">
                Request Info
              </Button>
            </a>
          </CardContent>
        </Card>
        {(car.status === "SOLD" || car.status === "UNAVAILABLE") && (
          <Alert variant="destructive">
            <AlertTitle className="capitalize">
              This car is {car.status.toLowerCase()}
            </AlertTitle>
            <AlertDescription>Please check again later.</AlertDescription>
          </Alert>
        )}
        {car.status !== "SOLD" && car.status !== "UNAVAILABLE" && (
          <Button
            className="w-full py-6 text-lg"
            onClick={handleBookTestDrive}
            disabled={testDriveInfo.userTestDrive}
          >
            <Calendar1 className="mr-2 h-5 w-5" />
            {testDriveInfo.userTestDrive
              ? `Booked for ${format(
                  new Date(testDriveInfo.userTestDrive.bookingDate),
                  "EEEE, MMMM d, yyyy"
                )}`
              : "Book Test Drive"}
          </Button>
        )}
      </div>

      {/* Right: Details (same height as image section) */}
      {/* Car Description */}
      <div className="col-span-2 mt-10">
        <h2 className="text-2xl font-semibold mb-3">Car Description</h2>
        <p className="text-gray-700 leading-relaxed mb-6">
          {car.description || "No description available for this vehicle."}
        </p>

        {/* Info Lists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* First List */}

          {/* Second List */}
          <div className="col-span-2 mt-10">
            <h3 className="text-2xl font-semibold mb-4">Car Specifications</h3>

            <div className="bg-gray-50 rounded-xl shadow-sm p-8">
              {/* Responsive grid with more width */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-10">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-600">Make</span>
                  <span className="font-medium">{car.make}</span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-600">Model</span>
                  <span className="font-medium">{car.model}</span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-600">Year</span>
                  <span className="font-medium">{car.year}</span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-600">Body Type</span>
                  <span className="font-medium">{car.bodyType}</span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-600">Fuel Type</span>
                  <span className="font-medium">{car.fuelType}</span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-600">Transmission</span>
                  <span className="font-medium">{car.transmission}</span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-600">Mileage</span>
                  <span className="font-medium">
                    {car.mileage.toLocaleString()} miles
                  </span>
                </div>

                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-600">Color</span>
                  <span className="font-medium">{car.color}</span>
                </div>

                {car.seats && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Seats</span>
                    <span className="font-medium">{car.seats}</span>
                  </div>
                )}

                {/* Extra details */}
                {car.engine && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Engine</span>
                    <span className="font-medium">{car.engine}</span>
                  </div>
                )}
                {car.horsepower && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Horsepower</span>
                    <span className="font-medium">{car.horsepower} HP</span>
                  </div>
                )}
                {car.torque && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Torque</span>
                    <span className="font-medium">{car.torque} Nm</span>
                  </div>
                )}
                {car.topSpeed && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Top Speed</span>
                    <span className="font-medium">{car.topSpeed} mph</span>
                  </div>
                )}
                {car.zeroToSixty && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">0-60 mph</span>
                    <span className="font-medium">{car.zeroToSixty} sec</span>
                  </div>
                )}
                {car.fuelTank && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Fuel Tank</span>
                    <span className="font-medium">{car.fuelTank} gallons</span>
                  </div>
                )}
                {car.groundClearance && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Ground Clearance</span>
                    <span className="font-medium">
                      {car.groundClearance} in
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-8 p-6 bg-white rounded-lg shadow-sm">
  <h2 className="text-2xl font-bold mb-6">Dealership Location</h2>

  <div className="bg-gray-50 rounded-lg p-6">
    <div className="flex flex-col md:flex-row gap-10 md:items-start">
      {/* Dealership Info */}
      <div className="flex items-start gap-4 md:flex-1">
        <LocateFixed className="h-6 w-6 text-blue-600 mt-1 flex-shrink-0" />
        <div className="space-y-2">
          <h4 className="font-semibold text-lg">Vehiql Motors</h4>
          <p className="text-gray-700">{testDriveInfo.dealership?.address || "Not Available"}</p>
          <p className="text-gray-700">Phone: {testDriveInfo.dealership?.phone || "Not Available"}</p>
          <p className="text-gray-700">Email: {testDriveInfo.dealership?.email || "Not Available"}</p>
        </div>
      </div>

      {/* Working Hours */}
      <div className="md:w-1/2 lg:w-1/3 mt-6 md:mt-0">
        <h4 className="font-semibold text-lg mb-3">Working Hours</h4>

        {/* container with subtle dividers for readability */}
        <div className="flex flex-col divide-y divide-gray-200 rounded-md bg-white/0">
          {testDriveInfo.dealership?.workingHours
            ? testDriveInfo.dealership.workingHours
                .sort((a, b) => {
                  const days = ["MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY","SUNDAY"];
                  return days.indexOf(a.dayOfWeek) - days.indexOf(b.dayOfWeek);
                })
                .map((day) => (
                  <div
                    key={day.dayOfWeek}
                    className="flex items-center justify-between py-2 text-sm text-gray-700"
                  >
                    {/* fixed width label so times align in a column */}
                    <span className="w-24 sm:w-28 md:w-32">{day.dayOfWeek.charAt(0) + day.dayOfWeek.slice(1).toLowerCase()}</span>
                    <span className="ml-4 text-right font-medium whitespace-nowrap">
                      {day.isOpen ? `${day.openTime} - ${day.closeTime}` : "Closed"}
                    </span>
                  </div>
                ))
            : ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(
                (day, index) => (
                  <div key={day} className="flex items-center justify-between py-2 text-sm text-gray-700">
                    <span className="w-24 sm:w-28 md:w-32">{day}</span>
                    <span className="ml-4 text-right font-medium whitespace-nowrap">
                      {index < 5 ? "09:00 - 18:00" : index === 5 ? "10:00 - 16:00" : "Closed"}
                    </span>
                  </div>
                )
              )}
        </div>
      </div>
    </div>
  </div>
</div>


    </div>
  );
};

export default CarDetails;
