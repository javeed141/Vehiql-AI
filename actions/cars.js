"use server";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai"
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {v4 as uuidv4} from "uuid"
import { revalidatePath } from 'next/cache';
import { toast } from "sonner";
import { serializeCarData, serializedCarsData } from "@/lib/helpers";

// Function to convert File to base64
  


  


// export async function processCarImageWithAI(file){
//     try{
//         if(!process.env.GEMINI_API_KEY)
//         {
//             throw new Error("Missing API Keys")
//         }
//         const genAI=new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
//         const model= genAI.getGenerativeModel({model:"gemini-1.5-flash"})
        
//         const base64Image=await fileToBase64(file);
    
//         const imagePart={
//             inlineData:{
//                 data:base64Image,
//                 mimeType:file.type
//             }
//         }

// const prompt = `
//       Analyze this car image and extract the following information:
//       1. Make (manufacturer)
//       2. Model
//       3. Year (approximately)
//       4. Color
//       5. Body type (SUV, Sedan, Hatchback, etc.)
//       6. Mileage
//       7. Fuel type (your best guess)
//       8. Transmission type (your best guess)
//       9. Price (your best guess)
//       9. Short Description as to be added to a car listing

//       Format your response as a clean JSON object with these fields:
//       {
//         "make": "",
//         "model": "",
//         "year": 0000,
//         "color": "",
//         "price": "",
//         "mileage": "",
//         "bodyType": "",
//         "fuelType": "",
//         "transmission": "",
//         "description": "",
//         "confidence": 0.0
//       }

//       For confidence, provide a value between 0 and 1 representing how confident you are in your overall identification.
//       Only respond with the JSON object, nothing else.
//     `;


//         //Get Response form gemini
//         const result=await model.generateContent([imagePart,prompt])
//         const response= await result.response; 
//         const text=await response.text()
//         const cleanedText=text.replace(/```(?:json)?\n?/g, "").trim();
        
//         //parse the JSON response 
//         try{
//             const carDetails=JSON.parse(cleanedText);

//             // validate the response format
//             const requiredFields=[
//                 "make",
//             "model",
//             "year",
//             "color",
//             "bodyType",
//             "price",
//             "mileage",
//             "fuelType",
//             "transmission",
//             "description",
//             "confidence",
//             ];

//             const missingFields=requiredFields.filter(field=> !(field in carDetails));

//             if(missingFields.length>0)
//             {
//                 throw new Error(`AI response missing required fields: ${missingFields.join(", ")}`)
//             }

//             return {success:true,data:carDetails}

//         }

//         catch(error){
//             console.log("Failed to Parse",error)
//             console.log("Raw Response",text)
//         }
//         return {
//             success:false,
//             error:"Failed to parse AI response"
//         }


//     }
//     catch(error){

//         console.error(error);
//         throw new Error("Gemini API error"+error.message)

//     }
// }

//Add a car to the database with images

//Add a car to the database with images
export async function processCarImageWithAI(payload={}) {
  if(!payload) return ;
  const { base64, file } = payload;

  try{
    // Check if API key is available
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key is not configured");
    }
    // Initialize Gemini API
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Convert image file to base64
    // const base64Image = await fileToBase64(file);

    // Create image part for the model
    const base64Image=base64
    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: file.type,
      },
    };

    // Define the prompt for car detail extraction
    const prompt = `
      Analyze this car image and extract the following information:
      1. Make (manufacturer)
      2. Model
      3. Year (give year in string format not in integer format(between 1901  to 2025) )
      4. Color
      5. Body type (SUV, Sedan, Hatchback, etc.)
      6. Mileage (guess not exact values between 20 to 100)
      7. Fuel type (your best guess)
      8. Transmission type (your best guess)
      9. Price (must be a string value not add $, rupee symbol , (,) dont not add comma also between 500000 - 3000000)
      9. Short Description as to be added to a car listing

      Format your response as a clean JSON object with these fields:
      {
        "make": "",
        "model": "",
        "year": 0000,
        "color": "",
        "price": "",
        "mileage": "",
        "bodyType": "",
        "fuelType": "",
        "transmission": "",
        "description": "",
        "confidence": 0.0
      }

      For confidence, provide a value between 0 and 1 representing how confident you are in your overall identification.
      Only respond with the JSON object, nothing else.
    `;

    // Get response from Gemini
    const result = await model.generateContent([imagePart, prompt]);
    const response = result.response;
    // Await the asynchronous text() method
    const text = await response.text(); 
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

    // Parse the JSON response
    try {
      const carDetails = JSON.parse(cleanedText);

      // Validate the response format
      const requiredFields = [
        "make",
        "model",
        "year",
        "color",
        "bodyType",
        "price",
        "mileage",
        "fuelType",
        "transmission",
        "description",
        "confidence",
      ];

      const missingFields = requiredFields.filter(
        (field) => !(field in carDetails)
      );

      if (missingFields.length > 0) {
        throw new Error(
          `AI response missing required fields: ${missingFields.join(", ")}`
        );
      }

      // Return success response with data
      return {
        success: true,
        data: carDetails,
      };
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      console.log("Raw response:", text);
      return {
        success: false,
        error: "Failed to parse AI response",
      };
    }
  } catch (error) {
    console.error(error);
    throw new Error("Gemini API error:" + error.message);
  }
}

export async function addCar({ carData, images }) {
    try {
      const { userId } = await auth();
      if (!userId) throw new Error("Unauthorized");
  
      const user = await db.user.findUnique({
        where: { clerkUserId: userId },
      });
  
      if (!user) throw new Error("User not found");
  
      // Create a unique folder name for this car's images
      const carId = uuidv4();
      const folderPath = `cars/${carId}`;
  
      // Initialize Supabase client for server-side operations
      const cookieStore = await cookies();
    //   const supabase = createClient(cookieStore);
  
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseKey) {
    console.error("❌ Supabase key is missing!");
}
    const supabase = createClient(supabaseUrl, supabaseKey);


      // Upload all images to Supabase storage
      const imageUrls = [];
  
      for (let i = 0; i < images.length; i++) {
        const base64Data = images[i];
  
        // Skip if image data is not valid
        if (!base64Data || !base64Data.startsWith("data:image/")) {
          console.warn("Skipping invalid image data");
          continue;
        }
  
        // Extract the base64 part (remove the data:image/xyz;base64, prefix)
        const base64 = base64Data.split(",")[1];
        const imageBuffer = Buffer.from(base64, "base64");
  
        // Determine file extension from the data URL
        const mimeMatch = base64Data.match(/data:image\/([a-zA-Z0-9]+);/);
        const fileExtension = mimeMatch ? mimeMatch[1] : "jpeg";
  
        // Create filename
        const fileName = `image-${Date.now()}-${i}.${fileExtension}`;
        const filePath = `${folderPath}/${fileName}`;
  
        // Upload the file buffer directly
        const { data, error } = await supabase.storage
          .from("vehicle-images")
          .upload(filePath, imageBuffer, {
            contentType: `image/${fileExtension}`,
          });
  
        if (error) {
          console.error("Error uploading image:", error);
          throw new Error(`Failed to upload image: ${error.message}`);
        }
  
        // Get the public URL for the uploaded file
        const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/vehicle-images/${filePath}`; // disable cache in config
  
        imageUrls.push(publicUrl);
      }
  
      if (imageUrls.length === 0) {
        throw new Error("No valid images were uploaded");
      }
  
      // Add the car to the database
      const car = await db.car.create({
        data: {
          id: carId, // Use the same ID we used for the folder
          make: carData.make,
          model: carData.model,
          year: carData.year,
          price: carData.price,
          mileage: carData.mileage,
          color: carData.color,
          fuelType: carData.fuelType,
          transmission: carData.transmission,
          bodyType: carData.bodyType,
          seats: carData.seats,
          description: carData.description,
          status: carData.status,
          featured: carData.featured,
          images: imageUrls, // Store the array of image URLs
        },
      });
  
      // Revalidate the cars list page
      revalidatePath("/");
  
      return {
        success: true,
      };
    } catch (error) {
      throw new Error("Error adding car:" + error.message);
    }
  }




  export async function getCars(search="")
  {
      try{
        let where={}
          if(search)
          {
            where.OR=[
              {make:{contains:search,mode:"insensitive"}},
              {model:{contains:search,mode:"insensitive"}},
              {color:{contains:search,mode:"insensitive"}},
            ];
          }

          //Execute main Query
          const cars=await db.car.findMany({
            where ,
            orderBy:{createdAt:"desc"}
          })

          const serializedCars=cars.map(serializeCarData)

          return {
            success:true,
            data:serializedCars
          }
      }
      catch(err)
      {
        console.error("error is ",err.message)
        return {
          success:false,
          error:err.message 
        }
      }
  }



  export async function deleteCar(id){
    try {
      const {userId}=await auth()
       if(!userId) throw new Error("Unaithorized")

        const car=await db.car.findUnique({
          where:{id},
          select:{images:true},
        })

        if(!car)
        {
          return {
            success:false,
            error:"Car Not Found"
          }
        }

        await db.car.delete({
          where:{id}
        })

        //images deleting 
        try{
          const cookieStore = cookies();
          const supabase = createClient(cookieStore);
            // Extract file paths from image URLs
          const filePaths = car.images
          .map((imageUrl) => {
            const url = new URL(imageUrl);
            const pathMatch = url.pathname.match(/\/vehicle-images\/(.*)/);
            return pathMatch ? pathMatch[1] : null;
          })
          .filter(Boolean);
        
          if (filePaths.length > 0) {
            const { error } = await supabase.storage
              .from("car-images")
              .remove(filePaths);
    
            if (error) {
              console.error("Error deleting images:", error);
              // We continue even if image deletion fails
            }
          }
        }
        catch(storageError){
          console.log("error is ",storageError)
        }
        revalidatePath("/admin/cars")
        return {
          success:true
        }
    } catch (error) {
      console.log("error is",error.message)
      return {
        success:false,
        error:error.message
      }
    }
  }




  export async function updateCarStatus(id, { status, featured }) {
    try {
      const { userId } = await auth();
      if (!userId) throw new Error("Unauthorized");
  
      const updateData = {};
  
      if (status !== undefined) {
        updateData.status = status;
      }
  
      if (featured !== undefined) {
        updateData.featured = featured;
      }
  
      // Update the car
      await db.car.update({
        where: { id },
        data: updateData,
      });
  
      // Revalidate the cars list page
      revalidatePath("/admin/cars");
  
      return {
        success: true,
      };
    } catch (error) {
      console.error("Error updating car status:", error);
      return {
        success: false,
        error: error.message,
      };
    }
  }