import React from 'react'
import TestDriveForm from './_components/test-drive-form'
import { getCarById } from '@/actions/car-listing'
import { notFound } from 'next/navigation'

export async function generateMetadata(){
    return {
        title:"Book Test Drive | Vehiql",
        description:"Scheduke a test drive in few seconds"
    }
}


const TestDrivePage = async({params}) => {


    const {id}=await params
    const result=await getCarById(id)
    // console.log(result.data.testDriveInfo)
    if(!result?.success)
    {
        return notFound()
    }

    return (
    <div>
        <TestDriveForm 
            car={result.data}
            testDriveInfo={result.data.testDriveInfo}

        />
    </div>
  )
}

export default TestDrivePage