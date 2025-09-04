import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";
import type { GetServerSideProps } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import type { Session } from "next-auth";

type Props = {
  user: {
    name?: string | null;
    email?: string | null;
  };
  accessToken?: string | null;
};

export default function UserDashboard({ user, accessToken }: Props) {
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col gap-6 px-4 py-6" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        <h1 className="text-xl font-semibold">User Dashboard</h1>

        <div className="flex items-center gap-4">
          <div className="text-sm">
            <div className="font-medium">{user.name ?? "Anonymous"}</div>
            <div className="text-gray-600">{user.email ?? "No email"}</div>
          </div>
        </div>

        <div className="text-sm text-gray-500">
          {/* Remove this once you start calling your API */}
          Access token present: {accessToken ? "yes" : "no"}
        </div>
        <Footer />
      </div>
    </KailashLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const session = (await getServerSession(
    ctx.req,
    ctx.res,
    authOptions
  )) as (Session & { accessToken?: string; idToken?: string }) | null;

  if (!session) {
    const callbackUrl = encodeURIComponent(ctx.resolvedUrl || "/userdashboard");
    return {
      redirect: {
        destination: `/signin-redirect?callbackUrl=${callbackUrl}`,
        permanent: false,
      },
    };
  }

  return {
    props: {
      user: {
        name: session.user?.name ?? null,
        email: session.user?.email ?? null,
      },
      accessToken: session.accessToken ?? null,
    },
  };
};