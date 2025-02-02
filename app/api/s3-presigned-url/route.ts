import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";

// AWS S3 클라이언트 초기화
const client = new S3Client({
  region: process.env.S3_REGION,

  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY!,
    secretAccessKey: process.env.S3_SECRET_KEY!,
  },
});

// GET 요청 핸들러
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const file = searchParams.get("file");
  const type = searchParams.get("type");
  const email = searchParams.get("email");

  if (!file) {
    return NextResponse.json(
      { error: "File query parameter is required" },
      { status: 400 }
    );
  }

  const uniqueId = globalThis.crypto.randomUUID();

  // const objectKey = `${email}/${type}/` + file;
  const objectKey = `${type}/${Date.now()}_${uniqueId}`;

  try {
    // Presigned URL 생성
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: objectKey,
    });

    const url = await getSignedUrl(client, command, { expiresIn: 60 });

    const objectUrl = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.S3_REGION}.amazonaws.com/${objectKey}`;

    return NextResponse.json({ presignedUrl: url, objectUrl, objectKey, file });
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    return NextResponse.json(
      { error: "Failed to generate presigned URL" },
      { status: 500 }
    );
  }
}
