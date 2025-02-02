// app/api/sheet-music/[id]/route.ts
import SheetMusicModel from "@/app/@db/sheetMusics";
import connectDB from "@/app/@db/db";
import { NextRequest, NextResponse } from "next/server";

// DELETE 메서드 구현: URL 경로의 id 파라미터를 사용합니다.
export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    // MongoDB 연결
    await connectDB();

    // context를 await하여 동적 라우트 파라미터에 접근합니다.
    const { params } = await context;
    console.log(`params :`, params.id);

    // params.id를 사용하여 해당 문서를 삭제합니다.
    const deletedMusicSheet = await SheetMusicModel.findByIdAndDelete(
      params.id
    );

    // 삭제된 문서가 없으면 404 반환
    if (!deletedMusicSheet) {
      return NextResponse.json(
        { error: "Music sheet not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(deletedMusicSheet);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
