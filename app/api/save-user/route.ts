import UserModel from "@/app/@db/users";
import connectDB from "@/app/@db/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const email = body.email;
  const name = body.name;

  try {
    // MongoDB 연결
    await connectDB();

    // 이미 존재하는 사용자 확인
    const existingUser = await UserModel.findOne({ email });

    // 사용자 정보 (신규 혹은 기존)를 저장합니다.
    const user = existingUser || (await UserModel.create({ email, name }));

    // NextResponse 객체를 생성합니다.
    const response = NextResponse.json(user);

    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
