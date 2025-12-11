"use client";
import React, { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
   Clock, Loader2, Save, Search, Settings, Shield, Users } from "lucide-react";
import useFetch from "@/hooks/use-fetch";
import {
  getDealershipInfo,
  getDealerShipInfo,
  getUsers,
  saveWorkingHours,
  updatedUserRole,
  updateUserRole,
} from "@/actions/settings";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
const SettingsForm = () => {
  const DAYS = [
    { value: "MONDAY", label: "Monday" },
    { value: "TUESDAY", label: "Tuesday" },
    { value: "WEDNESDAY", label: "Wednesday" },
    { value: "THURSDAY", label: "Thursday" },
    { value: "FRIDAY", label: "Friday" },
    { value: "SATURDAY", label: "Saturday" },
    { value: "SUNDAY", label: "Sunday" },
  ];
  const [workingHours, setWorkingHours] = useState(
    DAYS.map((day) => ({
      dayOfWeek: day.value,
      openTime: "09:00",
      closeTime: "18:00",
      isOpen: day.value !== "SUNDAY",
    }))
  );

  const [searchUsers, setSearchUsers] = useState("");
  const {
    loading: fetchingSettings,
    fn: fetchDealershipInfo,
    data: settingsData,
    error: settingsError,
  } = useFetch(getDealershipInfo);



  useEffect(()=>{
    if(settingsData?.success && settingsData.data)
    {
        const dealership=settingsData.data
        const mappedHours=DAYS.map(day=>{
            const hourData=dealership.workingHours?.find(
              (h)=> h.dayOfWeek=== day.value
            );
            if(hourData)
            {
              return {
                dayOfWeek:hourData.dayOfWeek,
                openTime:hourData.openTime,
                closeTime:hourData.closeTime,
                isOpen:hourData.isOpen
                }
            }

            return {
              dayOfWeek:day.value,
              openTime:"09:00",
              closeTime:"18:00",
              isOpen:day.value!=="SUNDAY"
            }
        })
        setWorkingHours(mappedHours)
    }
    
  },[settingsData])

  const {
    loading: savingHours,
    fn: saveHours,
    data: saveResult,
    error: saveError,
  } = useFetch(saveWorkingHours);

  const {
    loading: fetchingUsers,
    fn: fetchUsers,
    data: usersData,
    error: usersError,
  } = useFetch(getUsers);

  const {
    loading: updatingRole,
    fn: updateRole,
    data: updateRoleResult,
    error: updateRoleError,
  } = useFetch(updateUserRole);

  useEffect(() => {
    fetchDealershipInfo();
    fetchUsers();
  }, []);

  const handleWorkingHourChange = (index, field, value) => {
    const updatedHours = [...workingHours];
    updatedHours[index] = {
      ...updatedHours[index],
      [field]: value,
    };
    setWorkingHours(updatedHours);
  };


  const handleSaveHours=async()=>{
    await saveHours(workingHours)
    setWorkingHours(workingHours)
  }

  // useEffect(()=>{
  //   await saveHours()
  // })

  useEffect(()=>{
    if(saveResult?.success)
    {
        toast.success("Working hours saved successfully")
        fetchDealershipInfo();
    }
    if(updateRoleResult?.success)
    {
      toast.success("User role updated successfully")
      fetchUsers();
    }
  },[saveResult,updateRoleResult])


  
  const filteredUsers= usersData?.success
  ? usersData.data.filter(user=>
    user.name.toLowerCase().includes(searchUsers.toLowerCase()) ||
    user.email.toLowerCase().includes(searchUsers.toLowerCase())
  )
  :
  [usersData];

  const handleMakeAdmin=async(user)=>{
    if(
      confirm(`Are You sure want to give admin priviliges to ${user.name || user.email} ? Admin users can manage all aspects of the delaership`)
    )
    await updateRole(user.id,"ADMIN")

  }

  const handleRemoveAdmin=async(user)=>{
    if(
      confirm(`Are You sure want to remove admin priviliges to ${user.name || user.email} ? Admin users can manage all aspects of the delaership`)
    )
    await updateRole(user.id,"USER")
  }



  useEffect(() => {
    if (settingsError) {
      toast.error("Failed to load dealership settings");
    }

    if (saveError) {
      toast.error(`Failed to save working hours: ${saveError.message}`);
    }

    if (usersError) {
      toast.error("Failed to load users");
    }

    if (updateRoleError) {
      toast.error(`Failed to update user role: ${updateRoleError.message}`);
    }
  }, [settingsError, saveError, usersError, updateRoleError]);




  return (
    <div>
      <Tabs defaultValue="hours" className="">
        <TabsList>
          <TabsTrigger value="hours">
            <Clock /> Working Hours
          </TabsTrigger>
          <TabsTrigger value="admins">
            <Shield /> Admin Users
          </TabsTrigger>
        </TabsList>
        <TabsContent value="hours">
          <Card>
            <CardHeader>
              <CardTitle>Working Hours</CardTitle>
              <CardDescription>
                Set your dealerships working hours for each day of the week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {
                DAYS.map((day, index) => (
                  <div
                    key={day.label}
                    className="
                            grid grid-cols-12  items-center
                            px-4 py-3 rounded-lg border border-slate-200
                            bg-white shadow-sm
                            hover:bg-slate-50 transition-colors
                            "
                  >
                    {/* Day label */}
                    <div className="col-span-4 md:col-span-3 font-medium text-slate-800">
                      {day.label}
                    </div>

                    <div className="col-span-8 md:col-span-4 flex items-center">
                      <Checkbox
                        id={`is-Open-${day.value}`}
                        checked={workingHours[index]?.isOpen}
                        onCheckedChange={(checked) =>
                          handleWorkingHourChange(index, "isOpen", checked)
                        }
                        className="h-5 w-5 border-slate-300"
                      />
                      <Label
                        htmlFor={`is-Open-${day.value}`}
                        className="ml-2 cursor-pointer text-sm text-slate-700"
                      >
                        {workingHours[index]?.isOpen ? "Open" : "Closed"}
                      </Label>
                    </div>
                    {workingHours[index]?.isOpen ? (
                    <>
                       <div className="col-span-5 md:col-span-4 flex flex-row">
                        <div className="flex items-center  w-full">
                            <Clock className="h-4 w-10 text-gray-400" />
                            <Input
                            type="time"
                            value={workingHours[index]?.openTime}
                            onChange={(e) =>
                                handleWorkingHourChange(index, "openTime", e.target.value)
                            }
                            className="text-sm "
                            />
                        </div>
                        <div className="text-center col-span-1 p-3">to</div>
                        <div className="flex items-center gap-2">
                            <Clock className="h-4 w-10 text-gray-400" />
                            <Input
                            type="time"
                            value={workingHours[index]?.closeTime}
                            onChange={(e) =>
                                handleWorkingHourChange(index, "closeTime", e.target.value)
                            }
                            className="text-sm "
                            />
                        </div>
                        </div>


                      </>
                      
                    )
                    :
                    (<div className="text-gray w-full">
                        Closed All Day
                    </div>    
                    )
                }
                  </div>
                ))}
              </div>
              <div className="mt-2 p-3">
                <Button onClick={handleSaveHours} disabled={savingHours}>
                    {savingHours ?
                      (<>
                        <Loader2 className=" h-4 w-4 animate-spin"/>Saving...
                      </>)
                      
                      :
                      (<>
                      <Save className="mr-2 h-4 w-4"/> Save Working Hours
                      </>)
                    }
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="admins">

        <Card>
          <CardHeader>
            <CardTitle>Admin Users</CardTitle>
            <CardDescription>Manage Users with admin previliges</CardDescription>
          </CardHeader>
          <CardContent>
          <div className="flex items-center border rounded-md overflow-hidden w-full">
            <span className="px-3 text-gray-500 flex items-center">
              <Search className="h-5 w-5" />
            </span>
            <Input
              type="search"
              className=" text-gray-500 !border-0 !ring-0 !outline-none !shadow-none focus:!ring-0 focus:!outline-none focus:!shadow-none focus:!border-0 w-full"
              placeholder="Search Users"
              value={searchUsers}
              onChange={(e) => setSearchUsers(e.target.value)}
            />
          </div>
          {
            fetchingUsers ?
            (
              <div className="flex items-center justify-center align-middle mt-3">
                <Loader2 className="animate-spin mt-30 mb-30"/>
              </div>
            )
            :
            (
              usersData?.success && filteredUsers.length >0 ?(
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="">User</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {
                        filteredUsers.map(user=>{
                          return (
                            <TableRow>
                              <TableCell>
                              {user.imageUrl ? (
                                  <img
                                    src={user.imageUrl}
                                    alt={user.name || "User"}
                                    className="w-8 h-8 object-cover rounded-2xl"
                                  />
                                ) : (
                                  <Users className="h-4 w-4 text-gray-500" />
                                )}
                            <span>{user.name===null ?   "Unnamed User": user.name}</span>
                              </TableCell>
                            <TableCell className="">
                              {user.email}
                            </TableCell>
                            <TableCell>
                            <Badge
                              className={
                                user.role === "ADMIN"
                                  ? "bg-green-800"
                                  : "bg-gray-800"
                              }
                            >
                              {user?.role}
                            </Badge>
                            </TableCell>
                            <TableCell>
                              {user.role==="ADMIN" ?
                                (<Button
                                  variant={"outline"}
                                  size="sm"
                                  onClick={()=> handleRemoveAdmin(user)}
                                  disabled={updatingRole}
                                >
                                  Remove Admin
                                </Button>)
                                :
                                (
                                  <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={()=>handleMakeAdmin(user)}
                                  disabled={updatingRole}
                                  >
                                    Make Admin
                                  </Button>
                                )
                                
                              }
                            </TableCell>
                          </TableRow>
                          )
                        })
                      }
                    </TableBody>
                  </Table>

              )
              :
              (
                <>
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-4"/>
                <h3 className="text-lg font-medium text-gray-900 mb-1">No Users Found</h3>
                <p className="text-gray-500">
                  {searchUsers ? "No Users match your search criteria" :"There are no users registered yet"}
                </p>
                </>
              )
            )
          }
          </CardContent>
         
        </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsForm;
