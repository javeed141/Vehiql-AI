"use server";

import { serializeCarData } from "@/lib/helpers";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function getCarFilters(){
    try {
        const makes=await db.car.findMany({
            where:{status:"AVAILABLE"},
            select:{make:true},
            distinct:["make"],
            orderBy:{make:"asc"},
        });

        const bodyTypes=await db.car.findMany({
            where:{status:"AVAILABLE"},
            select:{bodyType:true},
            distinct:["bodyType"],
            orderBy:{bodyType:"asc"}
        })


        const fuelTypes=await db.car.findMany({
            where:{status:"AVAILABLE"},
            select:{fuelType:true},
            distinct:["fuelType"],
            orderBy:{fuelType:"asc"}
        });

        const transmissions=await db.car.findMany({
            where:{status:"AVAILABLE"},
            select:{transmission:true},
            distinct:["transmission"],
            orderBy:{transmission:"asc"}
        });


        const priceAggregations=await db.car.aggregate({
            where:{status:"AVAILABLE"},
            _min:{price:true},
            _max:{price:true}
        })


        return {
            success:true,
            data:{
                makes:makes.map(item => item.make),
                bodyTypes:bodyTypes.map(item => item.bodyType),
                fuelTypes:fuelTypes.map(item => item.fuelType),
                transmissions:transmissions.map(item => item.transmission),
                priceRange:{
                    min: priceAggregations._min.price ? 
                    parseFloat(priceAggregations._min.price.toString()) :0,
                    max: priceAggregations._max.price? parseFloat(priceAggregations._max.price.toString()) :10000
                }

            }
        }
    } catch (error) {
        throw new Error("Error Fetching car filters: "+error.message);
    }
}



export async function getCars({
    search="",
    make="",
    bodyType="",
    fuelType="",
    transmission="",
    minPrice=0,
    maxPrice=Number.MAX_SAFE_INTEGER,
    sortBy="newest",
    page=1,
    limit=6
}){
        try {
            const {userId}=await auth()
            let dbUser=null 
            if(userId){
                dbUser=await db.user.findUnique({
                    where:{clerkUserId:userId}
                })
            }
            let where={
                status:"AVAILABLE"
            }

            if(search){
                where.OR=[
                    {make:{contains:search,mode:"insensitive"}},
                    {model:{contains:search,mode:"insensitive"}},
                    {description:{contains:search,mode:"insensitive"}}
                ]
            }

        if(make) where.make={equals:make,mode:"insensitive"}
        if(bodyType) where.bodyType={equals:bodyType,mode:"insensitive"}
        if(fuelType) where.fuelType={equals:fuelType,mode:"insensitive"}
        if(transmission) where.transmission={equals:transmission,mode:"insensitive"}

        where.price={
            gte:parseFloat(minPrice) || 0
        }

        if(maxPrice && maxPrice < Number.MAX_SAFE_INTEGER)
                where.price={
            lte:parseFloat(maxPrice)
        }

        const skip=(page-1)* limit;

        let orderBy={}

        switch(sortBy){
            case "priceAsc":
                orderBy={price:"asc"};
                break;
            case "priceDesc":
                orderBy={price:"desc"};
                break;
            case "newest":
            default:
                orderBy={createdAt:"desc"};
                break;
        }

        const totalCars=await db.car.count({where})

        const cars=await db.car.findMany({
            where,
            take:limit,
            skip,
            orderBy,
        });

        let wishlisted=new Set();

        if(dbUser)
        {
            const savedCars=await db.userSavedCar.findMany({
                where:{userId:dbUser.id},
                select:{carId:true}
            });
            wishlisted=new Set(savedCars.map(saved=> saved.carId))
        }

        const serializedCars=cars.map(car=> serializeCarData(car,wishlisted.has(car.id)))

        return {
            success:true,
            data:serializedCars,
            pagination:{
                total:totalCars,
                page,
                limit,
                pages:Math.ceil(totalCars/limit),
            }
        }


        } catch (error) {
            
            throw new Error("Error fetching cars: "+error.message)
        }    
}



 
export async function  toggleSavedCar(carId){
    try {
        const {userId}=await auth()
        if(!userId) throw new Error("Unauthorized")

        const user=await db.user.findUnique({
            where:{clerkUserId:userId}
        })
        if(!user) throw new Error("User Not Found")

        const car=await db.car.findUnique({
            where:{id:carId}
        })
    
        if(!car)
        {
            return {
                success:false,
                error:"Car not Found "
            }
        }

        const existingSave=await db.userSavedCar.findUnique({
            where:{
                userId_carId:{
                    userId:user.id,
                    carId,
                }
            }
        })

        // const existingSave = await db.userSavedCar.findFirst({
        //     where: {
        //       userId: user.id,
        //       carId: carId,
        //     },
        //   });
          

        if(existingSave)
        {
            await db.userSavedCar.delete({
                where:{
                    userId_carId:{
                        userId:user.id,
                        carId,
                    }
                }
            })

            //  await db.userSavedCar.delete({
            //     where: {
            //       userId: user.id,
            //       carId: carId,
            //     },
            //   });
              

            revalidatePath("/saved-cars")
            return {
                success: true,
                saved: false,
                message: "Car removed from favorites",
              };
        }
        
        await db.userSavedCar.create({
            data: {
              userId: user.id,
              carId,
            },
          });
      
          revalidatePath(`/saved-cars`);
          return {
            success: true,
            saved: true,
            message: "Car added to favorites",
          };

    } catch (error) {
        throw new Error("Error toggling saved car:" + error.message);

    }

}




export async function getSavedCars(){
    try {
        const {userId}=await auth();
        if(!userId) throw new Error("User is not Authorized")
        const user=await db.user.findUnique({
            where:{clerkUserId:userId}
        })
        if(!user)
         {
            return {
                success:false,
                error:"USer Not Found"
            }
         }

        const cars=await db.userSavedCar.findMany({
            where:{userId:user.id},

            include:{
                car:true
            },
            orderBy:{savedAt:"desc"}

           }
        )
        if(!cars) {
            return {
                success:false,
                error:"No Cars Found"
            }
        } 

        const carsMap=cars.map((saved)=> serializeCarData(saved.car))

        return {
            success:true,
            data:carsMap
        }
    } catch (error) {
        throw new Error(error.message)
    }
}






export async function getCarById(carId)
{
    try {
        const {userId}=await auth()
        if (!userId) {
            return { success: false, error: "Unauthorized" };
          }
          
        const user=await db.user.findUnique({
            where:{clerkUserId:userId}
        });

        if(!user) throw new Error("User is not present")

        const car=await db.car.findUnique({
            where:{id:carId},
        });
        
        if(!car)
        {
            return {
            success:false,
            error:"Car Not Found"
            }
        }
        let isWishlisted=false;
        if(user)
        {
            const savedCar=await db.userSavedCar.findUnique({
                where:{
                    userId_carId:{
                        userId:user.id,
                        carId
                    }
                }
            })
            isWishlisted=!!savedCar;
        }

        const existingTestDrive=await db.testDriveBooking.findFirst({
            where:{
                carId,
                userId:user.id,
                status:{in:["PENDING","CONFIRMED","COMPLETED"]}
                },
                orderBy:{
                    createdAt:"desc"
            }
        })


        let userTestDrive=null;
        if(existingTestDrive)
        {
            userTestDrive={
                id:existingTestDrive.id,
                status:existingTestDrive.status,
                bookingDate:existingTestDrive.bookingDate.toISOString()
            }
        }

        const dealerShip=await db.dealershipInfo.findFirst({
            include:{
                workingHours:true,
            }
        })

      if(dealerShip)
      {
        return {
            success:true,
            data:{
                ...serializeCarData(car,isWishlisted),
                testDriveInfo:{
                    userTestDrive,
                    dealership:dealerShip
                    ?{
                        ...dealerShip,
                        createdAt:dealerShip.createdAt.toISOString(),
                        updatedAt:dealerShip.updatedAt.toISOString(),
                        workingHours:dealerShip.workingHours.map(hour=>({
                            ...hour,
                            createdAt:hour.createdAt.toISOString(),
                            updatedAt:hour.updatedAt.toISOString()
                        }))
                    }
                    : null
                }
            }
        }

      }
        return {
            success:false,
            error:"Not Found"
        }

    } catch (error) {
        return { success: false, error: "Error fetching car: " + error.message };
   
    }
}