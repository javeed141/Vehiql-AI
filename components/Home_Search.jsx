"use client";
import React, { useEffect, useState } from "react";
import { Input } from "./ui/input";
import { Camera, Upload } from "lucide-react";
import { Button } from "./ui/button";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import useFetch from "@/hooks/use-fetch";
import { processImageSearch } from "@/actions/home";

const HomeSearch = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isImageSearchActive, setIsImageSearchActive] = useState(false);
  const [imagePreview, setImagePreview] = useState(""); // For demo, set to true
  const [imageUploading, setImageUploading] = useState(false);
  const [searchImage, setSearchImage] = useState(null);

  const router=useRouter();

  const handleSearchText=async(event)=>{
    event.preventDefault()
    if(!searchTerm.trim())
    {
      toast.error("Please enter a search term ")
      return ;
    }

    router.push(`/cars?search=${encodeURIComponent(searchTerm)}`)
  

  }




  const {loading:isProcessing,data:processResult,fn:processImageFn,error:processError}=
  useFetch(processImageSearch)

  const handleImageSearch = async(e) => {
    e.preventDefault();

    if(!searchImage)
    {
      toast.error("Select a Image")
      return ;
    }
    const bytes = await searchImage.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64= buffer.toString("base64");
    const file=searchImage
      await processImageFn({base64,file});

  };

  useEffect(()=>{
    if(processError)
    {
      toast.error("Failed to analyse image: "+(processError.message || "Unknown Error"))
    }
  },[processError])

  useEffect(()=>{ 
    if(processResult?.success)
    {
      const params=new URLSearchParams()
      if(processResult.data.make) 
          params.set("make",processResult.data.make)
      if(processResult.data.bodyType)
          params.set("bodyType",processResult.data.bodyType)
      if(processResult.data.color) 
          params.set("color",processResult.data.color)

      router.push(`/cars?${params.toString()}`)
    }
  },[processResult])

  const onDrop = (acceptedFiles) => {
    // Do something with the files
    const file = acceptedFiles[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less tham 5MB");
        return;
      }
    }
    setImageUploading(true);
    setSearchImage(file);
    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result);
      setImageUploading(false);
      toast.success("Image Uploaded Successfully");
    };

    reader.onerror = () => {
      setImageUploading(false);
      toast.error("Failed to read the image");
    };

    reader.readAsDataURL(file);
  };

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({ onDrop, accept: { "image/*": [".jpeg", ".jpg", ".png"] } });

  return (
    <div className="flex flex-col    w-full p-0">
      {/* Top Text Search Form */}
      <form className="w-full" onSubmit={handleSearchText}>
        <div className="bg-white rounded-xl shadow-lg flex items-center p-0">
          <input
            type="text"
            placeholder="What are you looking for?"
            className="flex-grow px-5 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0 rounded-l-lg"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Camera
            size={35}
            className="rounded-xl cursor-pointer"
            style={{
              background: isImageSearchActive ? "black" : "",
              color: isImageSearchActive ? "white" : "",
            }}
            onClick={() => setIsImageSearchActive(!isImageSearchActive)}
          />
          <Button type="submit" className="ml-2 mr-2" variant="default" >
            Search
          </Button>
        </div>
      </form>

      {/* Bottom Image Upload Form */}
      {isImageSearchActive && (
        <div className="w-full flex justify-center mt-2">
          <form
            onSubmit={handleImageSearch}
            className="w-full  p-4 rounded-lg border bg-gray-50"
          >
            {imagePreview ? (
              <div className="flex flex-col justify-center items-center">
                <img
                  src={imagePreview}
                  alt="Car Preview"
                  className="h-40 object-contain mb-4"
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    setImagePreview("");
                    setSearchImage(null);
                  }}
                >
                  Remove Image
                </Button>
              </div>
            ) : (
              <div
                {...getRootProps()}
                className="w-full p-6 border-2 border-dashed border-gray-400 rounded-lg cursor-pointer hover:border-blue-500 transition-colors flex flex-col items-center text-center"
              >
                <Upload size={45} />
                <input {...getInputProps()} />
                {isDragActive && !isDragReject ? (
                  <p className="text-blue-600">
                    Leave the files here to upload
                  </p>
                ) : (
                  <p className="text-gray-600">
                    Drag & Drop a car image or click to select
                  </p>
                )}
                {isDragReject && (
                  <p className="text-red-500">Invalid Image Type</p>
                )}
                <p className="text-sm text-gray-400 mt-2">
                  Supports: JPG, PNG (max 5MB)
                </p>
              </div>
            )}
            {imagePreview && <Button 
            type="submit" className="mt-3" disabled={imageUploading || isProcessing}>
               {imageUploading ? "Uploading":isProcessing ? "Analysing Image..."  :"Search with this Image"} 
                </Button>}
          </form>
        </div>
      )}
    </div>
  );
};
export default HomeSearch;
