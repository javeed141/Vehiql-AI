"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge, Filter, Sliders, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import CardFilterControl from "./filter-control";
const CarFiltering = ({ filters }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  //
  const currentMake = searchParams.get("make") || "";
  const currentBodyType = searchParams.get("bodyType") || "";
  const currentFuelType = searchParams.get("fuelType") || "";
  const currentTransmission = searchParams.get("transmission") || "";
  const currentMinPrice = searchParams.get("minPrice")
    ? parseInt(searchParams.get("minPrice"))
    : filters.priceRange.min;
  const currentMaxPrice = searchParams.get("maxPrice")
    ? parseInt(searchParams.get("maxPrice"))
    : filters.priceRange.max;
  const currentSortBy = searchParams.get("sortBy") || "newest";

  // Local state for filters
  const [make, setMake] = useState(currentMake);
  const [bodyType, setBodyType] = useState(currentBodyType);
  const [fuelType, setFuelType] = useState(currentFuelType);
  const [transmission, setTransmission] = useState(currentTransmission);
  const [priceRange, setPriceRange] = useState([
    currentMinPrice,
    currentMaxPrice,
  ]);

  const [sortBy, setSortBy] = useState(currentSortBy);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  useEffect(() => {
    setMake(currentMake);
    setBodyType(currentBodyType);
    setFuelType(currentFuelType);
    setTransmission(currentTransmission);
    setPriceRange([currentMinPrice, currentMaxPrice]);
    setSortBy(currentSortBy);
  }, [
    currentMake,
    currentBodyType,
    currentFuelType,
    currentTransmission,
    currentMinPrice,
    currentMaxPrice,
    currentSortBy,
  ]);
  const activeFilterCount = [
    make,
    bodyType,
    fuelType,
    transmission,
    currentMinPrice > filters.priceRange.min ||
      currentMaxPrice < filters.priceRange.max,
  ].filter(Boolean).length;

  const currentFilters = {
    make,
    bodyType,
    fuelType,
    transmission,
    priceRange,
    priceRangeMin:filters.priceRange.min,
    priceRangeMax: filters.priceRange.max,

  }



  const handleFilterChange=(filterName,value)=>{
    switch(filterName){
        case "make":
            setMake(value)
            break;
        case "bodyType":
            setBodyType(value);
            break;
        case "fuelType":
            setFuelType(value)
            break
        case "transmission":
            setTransmission(value)
            break;
        case "priceRange":
            setPriceRange(value)
            break
                
    }
  }
  const handleClearFilter=(fileName)=>{
    handleFilterChange(fileName,"")
  }

  const clearFilters=()=>{
    setMake("")
    setBodyType("")
    setFuelType("")
    setTransmission("")
    setPriceRange([filters.priceRange.min,filters.priceRange.max]);
    setSortBy("newest")
    const params=new URLSearchParams()
    const search=searchParams.get("search")
    if(search) params.set("search",search)
    const query=params.toString()
    const url= query ? `${pathname}?${query}`: pathname
    
    router.push(url)
    setIsSheetOpen(false)
  }

  const applyFilters=()=>{
    const params=new URLSearchParams();
    if(make) params.set("make",make)
    if(bodyType) params.set("bodyType",bodyType)
    if(fuelType) params.set("fuelType",fuelType)
    if(transmission) params.set("transmission",transmission)
    if(priceRange[0] > filters.priceRange.min)
        params.set("minPrice",priceRange[0].toString())
    if(priceRange[1]<filters.priceRange.max)
        params.set("maxPrice",priceRange[1].toString())
    if(sortBy!=="newest")
        params.set("sortBy",sortBy)

    const search=searchParams.get("search")
    const page=searchParams.get("page")
    if(search) params.set("search",search)
    if(page && page!==1) params.set("page",page)

        const query=params.toString()
        const url= query ? `${pathname}?${query}`: pathname
        console.log("hello javeed")
    router.push(url)
    setIsSheetOpen(false)


  }
  return (
    <div>
      {/* Mobile */}
      <div className="flex lg:flex-col justify-between gap-4">
        <div className="lg:hidden mb-4">
          <div className="flex items-center">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className={"flex items-center gap-2"}>
                  <Filter className="h-4 w-4" /> Filters{" "}
                  {activeFilterCount > 0 && (
                    <Badge className="ml-5 h-5 w-5 rounded-full flex items-center justify-center">
                      {" "}
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className={"w-full sm:max-w-md overflow-y-auto"}
              >
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div>
                  <CardFilterControl filters={filters} 
                    currentFilters={currentFilters}
                    onFilterChange={handleFilterChange}
                    onClearFilter={handleClearFilter}                    

                  />
                </div>
                <SheetFooter className="sm:justify-between flex-row pt-2 border-t space-x-4 mt-auto">
                    <Button
                        variant="outline"
                        onClick={clearFilters}
                        className={"flex-1"}
                    >Reset</Button>
                    <Button
                        variant="outline"
                        onClick={applyFilters}
                    >Show Results</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      {/* Sort Selection */}
      <Select
        value={sortBy}
        onValueChange={(value) => {
          setSortBy(value);
          // Apply filters immediately when sort changes
          setTimeout(() => applyFilters(), 0);
        }}
      >
        <SelectTrigger className="w-[180px] lg:w-full">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          {[
            { value: "newest", label: "Newest First" },
            { value: "priceAsc", label: "Price: Low to High" },
            { value: "priceDesc", label: "Price: High to Low" },
          ].map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {/* Desktop */}
          <div className="hidden lg:block sticky top-24 space-y-4">
  <div className="border rounded-2xl overflow-hidden bg-white shadow-sm  mt-3">
    {/* Header */}
    <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
      <h3 className="font-semibold text-gray-700 flex items-center text-base">
        <Sliders className="mr-2 h-4 w-4 text-gray-500" />
        Filters
      </h3>
      {activeFilterCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs text-gray-500 hover:text-red-600 flex items-center"
          onClick={clearFilters}
        >
          <X className="h-3.5 w-3.5 mr-1" />
          Clear
        </Button>
      )}
    </div>

    {/* Filter Controls */}
    <div className="px-4 py-3 space-y-3">
      <CardFilterControl
        filters={filters}
        currentFilters={currentFilters}
        onFilterChange={handleFilterChange}
        onClearFilter={handleClearFilter}
      />
    </div>

    {/* Apply Button */}
    <div className="px-4 py-3 border-t bg-gray-50">
      <Button
      onClick={applyFilters}
      className="w-full rounded-xl h-9 text-sm font-medium shadow-sm hover:shadow-md transition">
        Apply Filters
      </Button>
    </div>
  </div>
</div>

    </div>
  );
};

export default CarFiltering;
// 
//  <Select value={sortBy}
//         onValueChange={(value)=> {
//             setSortBy(value)
//             console.log(value)
//             setTimeout(()=>applyFilters(),300)
//         }}

      
//       >
//         <SelectTrigger className="w-[180px] lg:w-full">
//             <SelectValue placeholder="Javeed" />
//         </SelectTrigger>
//         <SelectContent>
//         {
//             [{value:"newest",label:"Newest First"},
//               {value:"priceAsc",label:"Price: Low to High"},
//               {value:"priceDesc",label:"Price: High to Low"}  
//             ].map(option=>(
//                 <SelectItem key={option.value} value={option.value}>
//                     {option.label}
//                 </SelectItem>
//             ))
//         }
//         </SelectContent>
//         </Select>