import connectDB from "@/app/lib/config/mongodb";
import { generateToken } from "@/app/lib/jwt";
import userModel from "@/app/models/user.model";
import { ApiResponse } from "@/app/types/api.type";
import { loginBody } from "@/app/types/user.type";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body: loginBody = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message: "all field are required",
        },
        { status: 400 },
      );
    }

    const isExisted = await userModel.findOne({
      email,
    });

    if (!isExisted) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 },
      );
    }

    const matchPass = isExisted.comparePass(password);

    if (!matchPass) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          message: "invailid credentials",
        },
        { status: 401 },
      );
    }

    const token = generateToken({ userId: isExisted._id.toString() });

    let response = NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "user Logged In successfully",
        data: {
          _id: isExisted._id,
          email: isExisted.email,
          name: isExisted.name,
        },
      },
      { status: 201 },
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    return response;
  } catch (error) {
    console.log("some error from login api", error);
    return NextResponse.json<ApiResponse>({
      success: false,
      message: "something went wrong from login api",
      error: {
        error,
      },
    });
  }
}
