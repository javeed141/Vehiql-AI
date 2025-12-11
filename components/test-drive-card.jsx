
import React, { useState } from "react";
import { Card } from "./ui/card";
import Image from "next/image";
import { ArrowRight, Calendar, Car, Clock, Loader2, User } from "lucide-react";
import { Badge } from "./ui/badge";
import { format, parseISO } from "date-fns";
import { Button } from "./ui/button";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const formatTime = (timeString) => {
  try {
    return format(parseISO(`2022-01-01T${timeString}`), "h:mm a");
  } catch (error) {
    return timeString;
  }
};

const getStatusBadge = (status) => {
  switch (status) {
    case "PENDING":
      return <Badge className="bg-amber-100 text-amber-800">Pending</Badge>;
    case "CONFIRMED":
      return <Badge className="bg-green-100 text-green-800">Confirmed</Badge>;
    case "COMPLETED":
      return <Badge className="bg-blue-100 text-blue-800">Completed</Badge>;
    case "CANCELLED":
      return <Badge className="bg-gray-100 text-gray-800">Cancelled</Badge>;
    case "NO_SHOW":
      return <Badge className="bg-red-100 text-red-800">No Show</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const TestDriveCard = ({
  booking,
  onCancel,
  showActions = true,
  isPast = false,
  isAdmin = false,
  isCancelling = false,
  renderStatusSelector = () => null,
}) => {
  // console.log(booking.id)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const handleCancel = async () => {
    if (!onCancel){
      console.log("No Function");
      return;
    }
   const res= await onCancel(booking.id);
    setCancelDialogOpen(false);
  };

  return (
    <>
      <Card className="rounded-2xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition">
        <div className="flex flex-col md:flex-row">
          {/* Left: Car Image */}
          <div className="relative w-full md:w-1/3 h-[250px] md:h-auto bg-gray-100">
            {booking.car.images && booking.car.images.length > 0 ? (
              <img
                src={booking.car.images[0]}
                alt={`${booking.car.make} ${booking.car.model}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full w-full text-gray-400">
                <Car className="h-12 w-12" />
              </div>
            )}
          </div>

          {/* Right: Car Details */}
          <div className="p-4 md:w-2/3 flex flex-col justify-between">
            <div>
              {getStatusBadge(booking.status)}
              <h3 className="text-lg font-semibold mt-2">
                {booking.car.year} {booking.car.make} {booking.car.model}
              </h3>
              {renderStatusSelector()}
              <div className="space-y-2 my-3">
                <div className="flex items-center text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  {format(new Date(booking.bookingDate), "EEEE, MMMM d, yyyy")}
                </div>
                <div className="flex items-center text-gray-600">
                  <Clock className="h-4 w-4 mr-2" />
                  {formatTime(booking.startTime)} -{" "}
                  {formatTime(booking.endTime)}
                </div>
                {isAdmin && booking.user && (
                  <div className="flex items-center text-gray-600">
                    <User className="h-4 w-4 mr-2" />
                    {booking.user.name || booking.user.email}
                  </div>
                )}
              </div>
            </div>
            <Button asChild>
              <Link
                href={`/cars/${booking.carId}`}
                className="flex items-center gap-2 mb-2"
              >
                View Car
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            {(booking.status === "PENDING" ||
              booking.status === "CONFIRMED") && (
              <Button
                variant="destructive"
                size="sm"
                className={"w-full"}
                onClick={() => setCancelDialogOpen(true)}
                disabled={isCancelling}
              >
                {isCancelling ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Cancel"
                )}
              </Button>
            )}
          </div>
        </div>
      </Card>
     {onCancel && 
      ( <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Test Drive</DialogTitle>
            <DialogDescription>
            Are  you Sure want to cancel your test drive for the {" "}
            {booking.car.year} {booking.car.make} {booking.car.model} ? This action cannot be udone 
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Date:</span>
                  <span>
                    {format(
                      new Date(booking.bookingDate),
                      "EEEE, MMMM d, yyyy"
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Time:</span>
                  <span>
                    {formatTime(booking.startTime)} -{" "}
                    {formatTime(booking.endTime)}
                  </span>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={()=> setCancelDialogOpen(false)}
                disabled={isCancelling}
              >
                Keep Reservations
              </Button>
              <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isCancelling}
              >
              {isCancelling ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  "Cancel Reservation"
                )}
              </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>)
     }
    </>
  );
};

export default TestDriveCard;
