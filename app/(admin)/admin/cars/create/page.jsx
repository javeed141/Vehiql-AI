import React from 'react'
import AddCarForm from '../../_components/addcar-form'

export const metadata={
    title:"Add New Car| Vehiql Admin",
    dexcription:"This is javeed"
}

const page = () => {
  return (
    <div>
      <h1>Add New Car</h1>
      <AddCarForm />
    </div>
  )
}

export default page