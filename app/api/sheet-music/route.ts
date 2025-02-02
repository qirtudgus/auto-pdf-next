import SheetMusicModel from "@/app/@db/sheetMusics";
import connectDB from "@/app/@db/db";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(request: NextRequest) {
  const body = await request.json();

  try {
    // MongoDB 연결
    await connectDB();

    const music = await SheetMusicModel.findByIdAndUpdate(body.id, body, {
      new: true,
    });

    // NextResponse 객체를 생성합니다.
    const response = NextResponse.json(music);

    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  //header에 있는 user id를 가져옵니다.
  const userId = request.headers.get("user-id");

  try {
    // MongoDB 연결
    await connectDB();

    const musicSheets = await SheetMusicModel.find({
      user: userId,
    });

    // NextResponse 객체를 생성합니다.
    const response = NextResponse.json(musicSheets);

    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  try {
    // MongoDB 연결
    await connectDB();

    const music = await SheetMusicModel.create({
      ...body,
    });

    // NextResponse 객체를 생성합니다.
    const response = NextResponse.json(music);

    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
