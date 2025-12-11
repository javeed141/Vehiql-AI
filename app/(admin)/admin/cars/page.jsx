"use client";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CarIcon, EyeIcon, Loader2, MoreHorizontal, Plus, Search, Star, StarOff, Trash, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import useFetch from "@/hooks/use-fetch";
import { deleteCar, getCars, updateCarStatus } from "@/actions/cars";
import Image from "next/image";
import { formatCurrenct } from "@/lib/helpers";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
// export const metadata={
//     title:"Cars",
//     dexcription:"This is javeed"
// }






const page = () => {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const{loading:loadingCars,fn:fetchCars,data:fetchCarsData,error:fetchCarsError}=useFetch(getCars)
  const{loading:deletingCar,data:deleteResult,fn:deleteCarFn,error:deleteError}=useFetch(deleteCar)
  const {
    loading:updatingStatusLoading,
    fn:updateStatusFn,
    data:updatedStatusData,
    error:updatedStatusError}=
  useFetch(updateCarStatus)

  const[carToDelete,setCarToDelete]=useState(null)
  const[deleteDialogOpen,setDeleteDialogOpen]=useState(false)
  
  useEffect(()=>{
     fetchCars(search)
  },[search])


  useEffect(()=>{
    if(deleteResult?.success)
    {
      toast.success("Car Deleted Successfully")
      fetchCars(search)
    }
    if(updatedStatusData?.success)
    {
      toast.success("Car Updated Successfully")
      fetchCars(search)

    }

  },[deleteResult,updatedStatusData,search])


  useEffect(()=>{
    if(deleteError){
      toast.error("Failed to Delete Car")
    }


    if(updatedStatusError){
      toast.error("Failed to Update Car")
    }
    if(fetchCarsError){
      toast.error("Failed to Fetch Car")
    }

  },[deleteError,updatedStatusError,fetchCarsError])



  const searchInput = (e) => {
    e.preventDefault()
    fetchCars(search)
  };

const getStatusBadge=(status)=>{
  switch(status)
  {
    case "AVAILABLE":
      return (
        <Badge className="bg-green-100 text-green-800 hover-gb-green-100">Available</Badge>
      )
    case 'UNAVAILABLE':
      return (
        <Badge className="bg-amber-100 text-amber-800 hover-gb-amber-100">Unavailable</Badge>
      ) 
      case 'SOLD':
        return (
          <Badge className="bg-blue-100 text-blue-800 hover-gb-blue-100">Sold</Badge>
        ) 
  }
}

  const handleToggleFeatured=async( car)=>{
    if (updatingStatusLoading) return; // prevent double-click spam

    await updateStatusFn(car.id,{featured:!car.featured})
    fetchCars(search)
  }


  const handleDeleteCar=async()=>{
    if(!carToDelete) return;
    await deleteCarFn(carToDelete.id);
    setDeleteDialogOpen(false)
    setCarToDelete(null)
  }
  
const handleStatusUpdate=async(car,newStatus)=>{
  await updateStatusFn(car.id,{status:newStatus})
}

  return (
    <div className="space-y-4  ">
      <h1>Car Management</h1>
      <div className="flex flex-col sm:flex-row gap-4 items-start justify-around sm:items-center">
        <Button onClick={() => router.push("/admin/cars/create")}>
          <Plus className="h-4 w-4" /> Add Car
        </Button>

        <form onSubmit={searchInput} className="w-full sm:w-auto">
          <div className="flex items-center gap-2  ">
            <label htmlFor="javeed">
              {" "}
              <Search className="text-gray-500 w-5 h-5" />
            </label>
            <Input
              value={search}
              type="text"
              placeholder="Search cars..."
              className="border-1 focus:ring-0 flex-1 text-gray-700"
              id="javeed"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </form>

      </div>
      <div>
      <Card>
        
        <CardContent className={"p-0"}>
        {
          loadingCars && !fetchCarsData ? (<div className="flex justify-center items-center py-12"><Loader2 className="h-8 w-8 animate-spin"/>  </div>) : 
          (
          
            fetchCarsData?.success && fetchCarsData.data.length>0  ? 
            (<div className="overflow-x-auto">
                <Table>
              <TableCaption>A list of your recent invoices.</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Make & Model</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead >Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fetchCarsData.data.map(car=>{
                    return <TableRow key={car.id}>

                    <TableCell className={"w-[150px] h-[100px] rounded-md overflow-hidden"} >
                    {car.images && car.images.length>0 ? (
                      <div>
                <img src={car.images[0]} alt={car.model}   className="w-[120px] "/>

                    </div>)
                    : (<div>
                      <CarIcon className="h-6 w-6 text-gray-400"/>
                    </div>)  
                  }

                    </TableCell>
                  <TableCell>{car.make}  {" "} {car.model}</TableCell>
                  <TableCell>{car.year}</TableCell>
                  <TableCell>{formatCurrenct(car.price)}</TableCell>
                  <TableCell>{getStatusBadge(car.status)}</TableCell>
                  <TableCell>
                    <Button  
                      variant="ghost"
                      size="sm"
                      className="p-0 h-9 w-9"
                      onClick={() => handleToggleFeatured(car)}
                      disabled={updatingStatusLoading}
                    >
                      {car.featured ? (<Star className={"h-5 w-5 text-amber fill-amber-500"}/>) :(<StarOff className="h-5 w-5 text-gray-400" />)}
                    </Button>
                  </TableCell>

                    <TableCell>
                    <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <MoreHorizontal className="h-4 w-4 text-gray-700" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-48 bg-white shadow-lg rounded-md border border-gray-200">
                      <DropdownMenuLabel className="text-sm font-semibold text-gray-700">
                        Actions
                      </DropdownMenuLabel>
                      <DropdownMenuItem
                        className="hover:bg-gray-50 cursor-pointer"
                        onClick={() => router.push(`/cars/${car.id}`)}
                      >
                        <EyeIcon className="mr-2 h-4 w-4 text-blue-500" />
                        View
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="hover:bg-gray-50 cursor-pointer">
                        Status
                      </DropdownMenuItem>
                      <DropdownMenuItem className="hover:bg-green-50  cursor-pointer"
                      
                      onClick={()=>{
                        handleStatusUpdate(car,"AVAILABLE")
                      }}
                      disabled={car.status==="AVAILABLE" || updatingStatusLoading}
                      >
                        Set Available
                      </DropdownMenuItem>
                      <DropdownMenuItem className="hover:bg-yellow-50  cursor-pointer"
                       onClick={()=>{
                        handleStatusUpdate(car,"UNAVAILABLE")
                      }}
                      disabled={car.status==="UNAVAILABLE" || updatingStatusLoading}
                      >
                        Set UnAvailable
                      </DropdownMenuItem>
                      <DropdownMenuItem className="hover:bg-purple-50  cursor-pointer"
                      
                      onClick={()=>{
                        handleStatusUpdate(car,"SOLD")
                      }}
                      disabled={car.status==="SOLD" || updatingStatusLoading}
                      >
                        Mark as Sold
                      </DropdownMenuItem>

                      <DropdownMenuSeparator />

                      <DropdownMenuItem className="text-red-600 hover:bg-red-50 cursor-pointer"
                        onClick={()=>{
                          setCarToDelete(car);
                          setDeleteDialogOpen(true)
                        }}

                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                    </TableCell>
                  </TableRow>
                    
                })}
                
                
              </TableBody>
            </Table>
               
                </div>)  
            : (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <CarIcon className="h-12 w-12 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                No cars found
              </h3>
              <p className="text-gray-500 mb-4">
                {search
                  ? "No cars match your search criteria"
                  : "Your inventory is empty. Add cars to get started."}
              </p>
              <Button onClick={() => router.push("/admin/cars/create")}>
                Add Your First Car
              </Button>
            </div>
            )
          )
        }
        </CardContent>
     
      </Card>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
       
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Deletion</DialogTitle>
              <DialogDescription>
               Are you sure want to delete {carToDelete?.make} {" "}
               {carToDelete?.model}  ({carToDelete?.year})? This action cannot be undone
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline"
                onClick={()=> setDeleteDialogOpen(false)}
                disabled={deletingCar}
              >Cancel</Button>

          <Button
            variant="descructive"
            onClick={handleDeleteCar}
            disabled={deletingCar}
          >
          {
              deletingCar ? 
              (<>
                <Loader2 className="animate-spin"/>Deleting...
              </>)
              :
              ("Delete Car")
            }
          </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default page;
