import { db } from "@/lib/prisma";

export async function fillDealer(){
   try {
    const dealership=await db.dealerShipInfo.create({
        data:{}
    })
   } catch (error) {
    console.log(error.message)
   }

    console.log("Dealershio",dealership)
}