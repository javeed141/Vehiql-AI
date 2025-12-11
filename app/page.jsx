import CarCard from "@/components/car-card";
import { bodyTypes, carMakes, faqItems } from "@/components/data";
import HomeSearch from "@/components/Home_Search";
import { Button } from "@/components/ui/button";
import { Calendar, Car, ChevronRight, Shield, ShieldAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { SignedOut } from "@clerk/nextjs";
import { getFeaturedCars } from "@/actions/home";

export default async function Home() {
  const featuredCars=await getFeaturedCars()
  console.log(featuredCars)
  return (
    <div className="text-gray-950 mt-0 ">
      {/*Hero */}
     
      <section className="relative dotted-background md:py-16">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-8 text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-pink-500 to-red-500">
          <h1>Find your Dream Car</h1>
          <p className="">Advance AI car search and test drive from thousands of vehicles</p>
        </div>
        

        {/* Search */}
        <HomeSearch />
      </div>
  {/* Featured Cars */}
</section>

    <section className="py-12">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold">Featured Cars</h2>
          <Button className="flex items-center" asChild variant="outline">
          <Link href="/cars">
          View all <ChevronRight className="ml-1 h-4 w-4"/>
          </Link>  
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2  lg:grid-cols-3 gap-6">
          {featuredCars.map(car=>{
            return <CarCard key={car.id} car={car}/>
          })}
        </div>

        </div>
    </section>
    {/* {Another Section Displaying Company Models} */}
    <section className="py-12 bg-red-50">
  <div className="container mx-auto px-4">
    <div className="flex justify-between items-center mb-8">
      <h2 className="text-2xl font-bold">Browse By Make</h2>
      <Button className="flex items-center" asChild variant="outline">
        <Link href="/cars">
          View all <ChevronRight className="ml-1 h-4 w-4" />
        </Link>
      </Button>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {carMakes.map((make) => (
        <Link key={make.name} href={`/cars?make=${make.name}`}>
          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition duration-300 ease-in-out transform hover:-translate-y-1 p-4 flex flex-col items-center justify-center h-40">
            <div className="relative w-full h-20 mb-2">
              <Image
                src={make.image}
                alt={make.name}
                fill
                className="object-contain"
              />
            </div>
            <h3 className="text-sm font-medium text-gray-800 text-center">{make.name}</h3>
          </div>
        </Link>
      ))}
    </div>
  </div>
</section>

      {/* {}Why Choose Us */}
      <section className="bg-white py-16">
  <div className="container mx-auto  flex flex-col items-center">
    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 text-center mb-12">
      Why Choose Our Platform
    </h2>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl justify-around space-x-2.5">
      {/* 1st Box */}
      <div className="  flex flex-col items-center text-center p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
        <div className="bg-red-100 p-4 rounded-full mb-4">
          <Car className="w-8 h-8 text-blue-500" />
        </div>
        <h3 className="text-lg font-semibold mb-2 text-gray-900">Wide Selection</h3>
        <p className="text-sm text-gray-600">Thousands of vehicles from trusted dealerships and private sellers.</p>
      </div>

      {/* 2nd Box */}
      <div className=" flex flex-col items-center text-center p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
        <div className="bg-red-100 p-4 rounded-full mb-4">
          <Calendar className="w-8 h-8 text-blue-500" />
        </div>
        <h3 className="text-lg font-semibold mb-2 text-gray-900">Easy Scheduling</h3>
        <p className="text-sm text-gray-600">Book test drives and inspections at your convenience.</p>
      </div>

      {/* 3rd Box */}
      <div className=" flex flex-col items-center text-center  p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
        <div className="bg-red-100 p-4 rounded-full mb-4">
          <Shield className="w-8 h-8 text-blue-500" />
        </div>
        <h3 className="text-lg font-semibold mb-2 text-gray-900">Secure Deals</h3>
        <p className="text-sm text-gray-600">Safe, transparent transactions with verified sellers.</p>
      </div>
    </div>
  </div>
</section>

{/*Search by Body  */}
<section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Browse by Body Type</h2>
            <Button variant="ghost" className="flex items-center" asChild>
              <Link href="/cars">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {bodyTypes.map((type) => (
              <Link
                key={type.name}
                href={`/cars?bodyType=${type.name}`}
                className="relative group cursor-pointer"
              >
                <div className="overflow-hidden rounded-lg flex justify-end h-28 mb-4 relative">
                  <Image
                    src={
                      type.image 
                    }
                    alt={type.name}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent rounded-lg flex items-end">
                  <h3 className="text-white text-xl font-bold pl-4 pb-2 ">
                    {type.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
{/*faqs  */}
<section className="bg-white py-16 px-4 md:px-12" id="faq">
  <div className="max-w-3xl mx-auto">
    <h3 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-10">
      Frequently Asked Questions
    </h3>

    <div className="space-y-6">
      {faqItems.map((value, index) => (
        <Accordion type="single" collapsible key={index}>
          <AccordionItem value={`item-${index}`} className="bg-white">
            <AccordionTrigger className="text-left text-lg font-medium text-gray-800 hover:text-black focus:outline-none px-2 py-2 transition-colors">
              {value.question}?
            </AccordionTrigger>
            <AccordionContent className="text-gray-600 px-2 pt-1 text-base ">
              {value.answer}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ))}
    </div>
  </div>
</section>

<section className="py-16 px-4 text-white bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 dotted-background font-sans">
  <div className="max-w-5xl mx-auto text-center">
    
    {/* Heading */}
    <h2 className="text-4xl font-extrabold mb-6 tracking-tight leading-tight ">
      Ready To Find Your Dream Car
    </h2>

    {/* Paragraph */}
    <p className="text-lg text-blue-100 mb-10 max-w-2xl mx-auto leading-relaxed font-[Inter]">
      Join thousands of satisfied customers who found their perfect vehicle through our platform.
    </p>

    {/* Buttons */}
    <div className="flex justify-center gap-5 flex-wrap">
      <Button className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-6 py-2 rounded-md shadow-md transition">
        <Link href="/cars" className="text-white no-underline">
          View All Cars
        </Link>
      </Button>

      <SignedOut>
        <Button className="bg-transparent border border-white text-white text-lg px-6 py-2 rounded-md hover:bg-white hover:text-blue-900 transition" asChild>
          <Link href="/sign-in" className="no-underline">
            Sign Up Now
          </Link>
        </Button>
      </SignedOut>
    </div>
  </div>
</section>




    </div>
  );
}
