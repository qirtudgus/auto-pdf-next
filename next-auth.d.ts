// next-auth.d.ts
import { DefaultSession } from "next-auth";

// 사용자 문서 타입 정의 (원하는 속성에 맞게 변경)
export interface MyUser {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  // 필요한 필드를 추가
}

// Session 타입 확장: session.user에 MyUser 관련 정보를 포함합니다.
declare module "next-auth" {
  interface Session {
    user?: DefaultSession["user"] & Partial<MyUser>;
  }
}

// JWT 타입 확장: token에 userData를 추가합니다.
declare module "next-auth/jwt" {
  interface JWT {
    userData?: MyUser;
  }
}
