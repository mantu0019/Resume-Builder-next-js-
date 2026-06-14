import connectDB from "@/app/lib/config/mongodb";
import { generateToken } from "@/app/lib/jwt";
import userModel from "@/app/models/user.model";
import { ApiResponse } from "@/app/types/api.type";
import { registerBody } from "@/app/types/user.type";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body: registerBody = await req.json();
    const { name, email, password, mobile } = body;

    if (!name || !password || !email) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message: "all field are required",
        },
        { status: 400 },
      );
    }

   const isExisted = await userModel.findOne({
    email
   })

   if(isExisted){
    return NextResponse.json<ApiResponse>({
        success:false,
        message:"User already exist"
    },{status:409})
   }


   const newUser = await userModel.create({
     name,email,password,mobile
   })

   const token = generateToken({userId:newUser._id.toString()});

   const response = NextResponse.json<ApiResponse>({
    success:true,message:"user registered successfully",
    data:{
        _id:newUser._id,
        name:newUser.name,
        email:newUser.email,
     }
   },{status:201})

response.cookies.set("token",token,{
    httpOnly:true,
    sameSite:"lax",
    maxAge:60*60*1000
})

 
   return response
  } catch (error) {
    console.log("some error from register api", error);
      return NextResponse.json<ApiResponse>({
        success:false,
        message:"something went wrong",
        error:{
            error
        }
      },{status:500})
  }
}
