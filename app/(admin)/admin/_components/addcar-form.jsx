"use client";
import React, { useCallback, useEffect, useState } from "react";
import z, { optional } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Camera, Images, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { addCar, processCarImageWithAI } from "@/actions/cars";
import useFetch from "@/hooks/use-fetch";
import { useRouter } from "next/navigation";
const fuelTypes = ["Petrol", "Diesel", "Electric", "Hybrid", "Plug-in Hybrid"];
const transmissions = ["Automatic", "Manual", "Semi-Automatic"];
const bodyTypes = [
  "SUV",
  "Sedan",
  "Hatchback",
  "Convertible",
  "Coupe",
  "Wagon",
  "Pickup",
];
const carStatuses = ["AVAILABLE", "UNAVAILABLE", "SOLD"];

const carFormSchema = z.object({
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Mileage is required"),
  year: z.string().refine((val) => {
    const year = parseInt(val);
    return !isNaN(year) && year >= 1900 && year <= 2025;
  }, "valid year required"),
  price: z.string().min(1, "price is required"),
  mileage: z.string().min(1, "Mileage is required"),
  color: z.string().min(1, "Color is Required"),
  fuelType: z.string().min(1, "Fuel Type is required"),
  transmission: z.string().min(1, "Transmission is required"),
  bodyType: z.string().min(1, "Body Type is Required"),
  seats: z.string().optional(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  status: z.enum(["AVAILABLE", "UNAVAILABLE", "SOLD"]),
  featured: z.boolean().default(false),
});

const AddCarForm = () => {
  const {
    register,
    getValues,
    setValue,
    formState: { errors },
    watch,
    handleSubmit,
  } = useForm({
    resolver: zodResolver(carFormSchema),
    defaultValues: {
      make: "",
      model: "",
      year: "",
      price: "",
      mileage: "",
      color: "",
      fuelType: "Diesel",
      transmission: "",
      bodyType: "",
      seats: "",
      description: "",
      status: "AVAILABLE",
      featured: true,
    },
  });
  const [uploadedImages, setUploadImages] = useState([]);
  const [imageError, setImageError] = useState("");
  const [activeTab, setActiveTab] = useState("ai");
  const [imagePreview, setImagePReview] = useState(null);
  const [uploadAIImage, setUploadAIImage] = useState(null);
  const router = useRouter();

  const {
    data: addCarResults,
    loading: addCarLoading,
    fn: addCarFn,
  } = useFetch(addCar);

  useEffect(() => {
    if (addCarResults?.success) {
      toast.success("Car Added Successfully");
      router.push("/admin/cars");
    }
  }, [addCarResults, router]);

  const removeImage = (index) => {
    setUploadImages((prev) => prev.filter((inameg, i) => i != index));
  };

  const onMultiImagesDrop = (acceptedFiles) => {
    const validFiles = acceptedFiles.filter((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name}   exceeds 5 MB limit and will be skipped`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;
    const newImages = [];
    validFiles.forEach((file) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        newImages.push(e.target.result);
        if (newImages.length === validFiles.length) {
          setUploadImages((prev) => [...prev, ...newImages]);
          setImageError("");
          toast.success(`Successfully uploaded ${validFiles.length} images`);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const {
    getRootProps: getMultiImageRootProps,
    getInputProps: getMultiImageInputProps,
  } = useDropzone({
    onDrop: onMultiImagesDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp"] },
    multiple: true,
  });

  const onAiDrop = useCallback((acceptedFiles) => {
    // Do something with the files
    const file = acceptedFiles[0];
    if(!file) return;
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less tham 5MB");
        return;
      }
    } 
    setUploadAIImage(file);
    const reader = new FileReader();

    reader.onload = (e) => {
      setImagePReview(e.target.result);
      toast.success("Image Uploaded Successfully");
    };

    reader.readAsDataURL(file);
  },[]);
  //{/*Ai Image Matter Colelcting   */}
  let {loading:processImageLoading,fn:processImageFn,data:processImageData,error:processImageError}=useFetch(processCarImageWithAI)

  useEffect(()=>{
    if(processImageError)
    {
      toast.error(processImageError.message || "Failed to upload car")
    }
  },[processImageError])

  useEffect(()=>{
    if(processImageData?.success){
      if(!uploadAIImage ||   !imagePreview) {
        toast.error("Image is not present")
        return ;
      }
      const carDetails=processImageData.data
      setValue("make",carDetails.make)
      setValue("model",carDetails.model)
      setValue("year",carDetails.year)
      setValue("price",carDetails.price)
      setValue("mileage",carDetails.mileage)
      setValue("color",carDetails.color)
      setValue("fuelType",carDetails.fuelType)
      setValue("transmission",carDetails.transmission)
      setValue("bodyType",carDetails.bodyType)
      setValue("description",carDetails.description)
      setActiveTab("manual")
      const reader=new FileReader()
      reader.onload=(e)=>{
        setUploadImages((prev)=> [...prev,e.target.result])
      }
      reader.readAsDataURL(uploadAIImage);
      toast.success("Successfully extracted car details", {
        description: `Detected ${carDetails.year} ${carDetails.make} ${
          carDetails.model
        } with ${Math.round(carDetails.confidence * 100)}% confidence`,
      });

    }

  },[processImageData,uploadAIImage,setValue])

  const processWithAi=async()=>{
    if(!uploadAIImage || !uploadedImages || !imagePreview)
    {
      toast.error("Please Upload image")
      console.log(!uploadAIImage)

      return;
    }
    const bytes = await uploadAIImage.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64= buffer.toString("base64");
    const file=uploadAIImage
   if(uploadAIImage) await processImageFn({base64,file})
  }



  const clearForm = () => {
    setValue("make","")
    setValue("model","")
    setValue("year","")
    setValue("price","")
    setValue("mileage","")
    setValue("color","")
    // setValue("fuelType",)
    // setValue("transmission",carDetails.transmission)
    setValue("bodyType","")
    setValue("description","")
    // setActiveTab("manual")

    setUploadImages([])
    setImagePReview(null)
    processImageData=null;
    processImageFn(null)
    setUploadAIImage(null)
  };

  const { getRootProps: getAiProps, getInputProps: getAiInputProps } =
    useDropzone({
      onDrop: onAiDrop,
      accept: { "image/*": [".jpeg", ".jpg", ".png"] },
      maxFiles: 1,
      multiple: false,
    });

  const onSubmit = async (data) => {
    if (uploadedImages.length === 0) {
      setImageError("Please upload at least one image");
      return;
    }
    const carData = {
      ...data,
      year: parseInt(data.year),
      price: parseFloat(data.price),
      mileage: parseInt(data.mileage),
      seats: data.seats ? parseInt(data.seats) : null,
    };

    await addCarFn({
      carData,
      images: uploadedImages,
    });
  };

  return (
    <div>
      {/* Form */}
      <Tabs
        defaultValue="manual"
        className="mt-6"
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="manual">Manual Entry</TabsTrigger>
          <TabsTrigger value="ai">AI Upload</TabsTrigger>
        </TabsList>
        <TabsContent value="manual">
          <Card>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="make">Make</Label>
                    <Input
                      id="make"
                      {...register("make")}
                      placeholder="e.g. Toyota"
                      className={errors.make ? "border-red-500" : ""}
                    />
                    {errors.make && (
                      <p className="text-xs text-red-500">
                        {errors.make.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="model">Model</Label>
                    <Input
                      id="model"
                      {...register("model")}
                      placeholder="e.g. Camry"
                      className={errors.model ? "border-red-500" : ""}
                    />
                    {errors.model && (
                      <p className="text-xs text-red-500">
                        {errors.model.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="year">Year</Label>
                    <Input
                      id="year"
                      {...register("year")}
                      className={errors.year ? "border-red-500" : ""}
                      placeholder={"e.g. 1995"}
                    />
                    {errors.year && (
                      <p className="text-xs text-red-500">
                        {errors.year.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      {...register("price")}
                      className={errors.year ? "border-red-50" : ""}
                      placeholder={"e.g.12000"}
                    />
                    {errors.price && (
                      <p className="text-xs text-red-500">
                        {errors.price.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mileage">mileage</Label>
                    <Input
                      id="mileage"
                      {...register("mileage")}
                      className={errors.mileage ? "border-red-50" : ""}
                      placeholder={"e.g. 1500"}
                    />
                    {errors.mileage && (
                      <p className="text-xs text-red-500">
                        {errors.mileage.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="color">color</Label>
                    <Input
                      id="color"
                      {...register("color")}
                      className={errors.color ? "border-red-50" : ""}
                      placeholder={"e.g. Blue"}
                    />
                    {errors.color && (
                      <p className="text-xs text-red-500">
                        {errors.color.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fuelType">Fuel Type</Label>
                    <Select
                      onValueChange={(value) => setValue("fuelType", value)}
                      defaultValue={getValues("fuelType")}
                      value={watch("fuelType")}
                    >
                      <SelectTrigger
                        className={`w-full ${
                          errors.bodyType ? "border-red-500" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select Fuel Type" />
                      </SelectTrigger>
                      <SelectContent>
                        {fuelTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.fuelType && (
                      <p className="text-xs text-red-500">
                        {errors.fuelType.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2 ">
                    <Label htmlFor="transmission">Transmission</Label>
                    <Select
                      onValueChange={(value) => setValue("transmission", value)}
                      defaultValue={getValues("transmission")}
                    >
                      <SelectTrigger
                        className={`w-full ${
                          errors.bodyType ? "border-red-500" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select  Type" />
                      </SelectTrigger>
                      <SelectContent className={""}>
                        {transmissions.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.transmission && (
                      <p className="text-xs text-red-500">
                        {errors.transmission.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2 ">
                    <Label htmlFor="bodyType">Body Type</Label>
                    <Select
                      onValueChange={(value) => setValue("bodyType", value)}
                      defaultValue={getValues("bodyType")}
                    >
                      <SelectTrigger
                        className={`w-full ${
                          errors.bodyType ? "border-red-500" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select Body Type" />
                      </SelectTrigger>
                      <SelectContent className={""}>
                        {bodyTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.bodyType && (
                      <p className="text-xs text-red-500">
                        {errors.bodyType.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="seats">
                      Number Of Seats{" "}
                      <span className="text-gray-500">(Optional)</span>{" "}
                    </Label>
                    <Input
                      id="seats"
                      {...register("seats")}
                      className={errors.color ? "border-red-50" : ""}
                      placeholder={"e.g. 2"}
                    />
                    {errors.seats && (
                      <p className="text-xs text-red-500">
                        {errors.seats.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 ">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      onValueChange={(value) => setValue("status", value)}
                      defaultValue={getValues("status")}
                    >
                      <SelectTrigger
                        className={`w-full ${
                          errors.bodyType ? "border-red-500" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent className={""}>
                        {carStatuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0) + status.slice(1).toLowerCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.status && (
                      <p className="text-xs text-red-500">
                        {errors.status.message}
                      </p>
                    )}
                  </div>

                  {/* Description */}
                </div>
                <div className="-20 space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    className={`min-h-32 max-w-full ${
                      errors.description ? "border-red-50" : ""
                    }`}
                    placeholder={"Enter the detailed description of the Car"}
                  />
                  {errors.description && (
                    <p className="text-xs text-red-500">
                      {errors.description.message}
                    </p>
                  )}
                </div>
                {/* Featured */}
                <div className="flex items-start space-x-3 space-y-0 rounded-md border p-4">
                  <Checkbox
                    id="featured"
                    checked={watch("featured")}
                    onCheckedChange={(value) => {
                      setValue("featured", value);

                    }}
                    className={"cursor-pointer"}
                  />
                  
                  <div className="space-y-1 leading-none"
>
                    <Label htmlFor="featured">Feature this car</Label>
                    <p className="text-sm text-gray-500">
                      Featured cars appear on the homepage
                    </p>
                  </div>
                </div>
                {/* DropZone */}
                <div className="space-y-2">
                  <Label
                    htmlFor="images"
                    className={imageError ? "text-red-500" : ""}
                  >
                    Images{" "}
                    {imageError && <span className="text-red-500">*</span>}
                  </Label>
                  <div
                    {...getMultiImageRootProps()}
                    className="w-full p-6 border-2 border-dashed border-gray-400 rounded-lg cursor-pointer hover:border-blue-500  hover:bg-gray-200 transition-colors flex flex-col items-center text-center"
                  >
                    <Upload size={45} />
                    <input {...getMultiImageInputProps()} />
                    <p className="text-gray-600">
                      Drag and Drog or click to upload multiple images
                    </p>

                    <p className="text-sm text-gray-400 mt-2">
                      Supports: JPG, PNG (max 5MB)
                    </p>
                  </div>
                  {imageError && <span>{imageError}</span>}
                </div>
                {/* images displaying */}
                {uploadedImages.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-medium mb-2">
                      Uploaded Images ({uploadedImages.length})
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {uploadedImages.map((image, index) => (
                        <div key={index} className="relative group">
                          {image && (
                            <div key={image}>
                              <Image
                                src={image}
                                height={150}
                                width={150}
                                alt={`Car image ${index + 1}`}
                                priority
                              />
                            </div>
                          )}
                          <Button
                            type="button"
                            size="icon"
                            variant="destructive"
                            className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity m-0 p-0"
                            onClick={() => removeImage(index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <Button
                  className={"w-full md:w-auto"}
                  type="submit"
                  disabled={addCarLoading}
                >
                  {addCarLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding Car...
                    </>
                  ) : (
                    "Add Car"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle>AI Powdered Car Details Extraction</CardTitle>
              <CardDescription>
                Upload an image of a car and let AI extract its details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div>
                <div>
                  {imagePreview ? (
                    <div className="flex flex-col items-center">
                      {imagePreview && (
            <img
              src={imagePreview}
              alt="Car Preview"
              width={200}
              height={250}
              className="max-h-56 max-w-full object-contain mb-4"
            />
          )}

                      <div className="flex gap-2"> 
                        <Button 
                          variant={"outline"}
                        onClick={()=>{
                          setImagePReview(null)
                          setUploadAIImage(null)
                          clearForm()
                          setUploadImages
                        }}>
                          Remove
                        </Button>

                        <Button 
                          variant={"outline"}
                          size={25}
                        onClick={processWithAi}
                        disabled={processImageLoading}
                        >
                          {processImageLoading ? 
                          (
                            <>
                            <Loader2 className=" mr-2 ml-2 h-4 w-4 animate-spin " />Processing...
                            </>
                          )
                            :
                            (
                              <>
                              <Camera className="mr-2 h-4 w-4"/>
                              Extract Details
                              </>
                            )
                        }
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div
                      {...getAiProps()}
                      className="w-full p-6 border-2 border-dashed border-gray-400 rounded-lg cursor-pointer hover:border-blue-500 transition-colors flex flex-col items-center text-center"
                    >
                      <Camera size={45} />
                      <input {...getAiInputProps()} />

                      <p className="text-sm text-gray-400 mt-2">
                        Supports: JPG, PNG (max 5MB)
                      </p>
                    </div>
                  )}
                </div>
                <div className="bg-gray-50 p-4 rounded-md mt-3">
                  <h3 className="font-medium mb-2">How it works</h3>
                  <ol className="space-y-2 text-sm text-gray-600 list-decimal pl-4">
                    <li>Upload a clear image of the car</li>
                    <li>Click "Extract Details" to analyze with Gemini AI</li>
                    <li>Review the extracted information</li>
                    <li>Fill in any missing details manually</li>
                    <li>Add the car to your inventory</li>
                  </ol>
                </div>

                <div className="bg-amber-50 p-4 rounded-md">
                  <h3 className="font-medium text-amber-800 mb-1">
                    Tips for best results
                  </h3>
                  <ul className="space-y-1 text-sm text-amber-700">
                    <li>• Use clear, well-lit images</li>
                    <li>• Try to capture the entire vehicle</li>
                    <li>• For difficult models, use multiple views</li>
                    <li>• Always verify AI-extracted information</li>
                  </ul>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <p>Card Footer</p>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AddCarForm;
