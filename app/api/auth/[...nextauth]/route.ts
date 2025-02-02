import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    // signIn: async ({ user, account, profile }) => {
    //   try {
    //     const data = await fetch(
    //       `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/save-user`,
    //       {
    //         method: "POST",
    //         headers: {
    //           "Content-Type": "application/json",
    //         },
    //         body: JSON.stringify({
    //           email: user.email,
    //           name: user.name,
    //         }),
    //       }
    //     );

    //     const userResult = await data.json();

    //     console.log(`userResult :`, userResult);
    //   } catch (e) {
    //     console.error("signIn error ", e);
    //   }
    //   return true;
    // },
    jwt: async ({ token, user }) => {
      // 최초 로그인 시 user가 정의됩니다.
      if (user) {
        try {
          // /api/save-user API를 호출하여 DB에 사용자 정보를 저장하거나 불러옵니다.
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/save-user`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                email: user.email,
                name: user.name,
              }),
            }
          );
          // API 응답에서 사용자 정보를 받아옵니다.
          const userData = await res.json();
          // 사용자 정보를 토큰에 추가합니다.
          token.userData = userData;
        } catch (error) {
          console.error(
            "JWT callback에서 사용자 정보를 가져오는 중 에러 발생:",
            error
          );
        }
      }
      return token;
    },

    session: async ({ session, token }) => {
      // JWT 콜백에서 추가한 사용자 정보를 세션에 병합합니다.
      if (token.userData) {
        session.user = {
          ...session.user,
          ...token.userData,
        };
      }
      return session;
    },
  },
});

export { handler as GET, handler as POST };
