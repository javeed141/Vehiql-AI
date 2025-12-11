"use server"

import { aj } from "@/lib/arcjet";
import { serializeCarData } from "@/lib/helpers";
import { db } from "@/lib/prisma";
import { request } from "@arcjet/next";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function getFeaturedCars(limit=3)
{
        try {
            const cars=await db.car.findMany({
                where:{
                    featured:true,
                    status:"AVAILABLE"
                },
                take:limit,
                orderBy:{createdAt :"desc"}
            })
            // const ans=cars.map(serializeCarData)
            return cars.map(serializeCarData)


        } catch (error) {
            throw new Error("Error Fetching featured cars: "+error.message);
        }
}



export async function processImageSearch({base64,file})
{
    try {
        //rate limiting 
        const req=await request()
        const decision=await aj.protect(req,{
            requested:1
        });
        if(decision.isDenied())
        {
            if(decision.reason.isRateLimit())
            {
                const {remaining,reset}=decision.reason;
                console.error({
                    code:"RATE_LIMIT_EXCEED",
                    details:{
                        remaining,
                        resetInSeconds:reset
                    }
                })
                throw new Error("Too many requests . Please try again")
            }
            throw new Error("Request Blocked");

        }
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("Gemini API key is not configured");
          }

          const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
          const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
          // Convert image file to base64
          const base64Image=base64
      
          // Create image part for the model
          const imagePart = {
            inlineData: {
              data: base64Image,
              mimeType: file.type,
            },
          };
      
          // Define the prompt for car search extraction
          const prompt = `
            Analyze this car image and extract the following information for a search query:
            1. Make (manufacturer)
            2. Body type (SUV, Sedan, Hatchback, etc.)
            3. Color
      
            Format your response as a clean JSON object with these fields:
            {
              "make": "",
              "bodyType": "",
              "color": "",
              "confidence": 0.0
            }
      
            For confidence, provide a value between 0 and 1 representing how confident you are in your overall identification.
            Only respond with the JSON object, nothing else.
          `;

              // Get response from Gemini
    const result = await model.generateContent([imagePart, prompt]);
    const response = await result.response;
    const text = response.text();
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

        try {
            const carDetails=JSON.parse(cleanedText)

            return {
                success:true,
                data:carDetails
            };
        } catch (error) {
                console.error("Failed to parse AI response: ",parseError)
                return {
                    success:false,
                    error:"Failed to parse AI Error"
                }
        }

    } catch (error) {
        throw new Error("Ai Search Error "+error.message)
    }
}