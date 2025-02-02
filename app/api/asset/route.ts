// app/api/asset/route.ts
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/@db/db";
import AssetModel from "@/app/@db/assets";

// POST 요청 핸들러: 클라이언트에서 S3 업로드 후 전달받은 asset 정보를 DB에 저장합니다.
export async function POST(request: NextRequest) {
  try {
    // 요청 바디에서 asset 정보 추출 (userId, kind, key, name)
    const { userId, kind, key, name, type } = await request.json();

    // 입력값 검증 (필수 항목 체크)
    if (!userId || !kind || !key || !name) {
      return NextResponse.json(
        { error: "모든 필드(userId, kind, key, name)가 필요합니다." },
        { status: 400 }
      );
    }

    // MongoDB 연결
    await connectDB();

    // Asset 도큐먼트 생성
    const asset = await AssetModel.create({
      user: userId, // 여기서 userId는 ObjectId 문자열이어야 합니다.
      kind, // 예: AssetKind.MusicSheet 또는 AssetKind.Music
      key, // S3에 업로드된 파일의 key (예: 고유 파일명)
      name, // 사용자에게 보여질 파일 이름 (원본 파일명 등)
      type, // 파일 MIME 타입
    });

    return NextResponse.json(asset);
  } catch (error) {
    console.error("Asset 생성 에러: ", error);
    return NextResponse.json(
      { error: "Asset 생성에 실패했습니다." },
      { status: 500 }
    );
  }
}
