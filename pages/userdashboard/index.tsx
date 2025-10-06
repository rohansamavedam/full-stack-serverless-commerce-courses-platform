/* eslint-disable @next/next/no-img-element */
import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import Link from "next/link";
import { Session } from "next-auth";

type Course = {
  id: string;
  title: string;
  productImage: string | null;
  slug: string | null;
};

export default function UserDashboard({
  user,
  courses,
  authError,
}: {
  user: { name: string | null; email: string };
  courses: Course[];
  authError?: boolean;
}) {
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";
  const imgFor = (c: Course) => c.productImage || "/placeholder.png";

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div
        className="flex flex-col"
        style={{ minHeight: `calc(100vh - ${headerOffset})` }}
      >
        {/* Main Content */}
        <div className="flex-grow px-20 py-10">
          {/* Greeting */}
          <h1 className="text-2xl font-semibold">
            Welcome, {user?.name || "Seeker"}
          </h1>
          <p className="mt-1 text-sm text-gray-600 italic">
            Your journey begins here. Signed in as {user?.email ?? "—"}.
          </p>

          {/* Divider */}
          <div className="mt-6 border-t border-gray-200" />

          {/* Courses */}
          {authError ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-lg text-gray-600">
                Your session expired.&nbsp;
                <Link
                  href={`/signin-redirect?callbackUrl=${encodeURIComponent(
                    "/userdashboard"
                  )}`}
                  className="underline"
                >
                  Please sign in again
                </Link>
                &nbsp;to load your courses.
              </p>
            </div>
          ) : courses.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-lg text-gray-500">
                You haven&apos;t purchased a course yet. Explore the{" "}
                <Link href="/courses" className="underline">
                  Courses
                </Link>{" "}
                page to begin.
              </p>
            </div>
          ) : (
            <>
              <h2 className="mt-8 mb-4 text-lg font-medium">Your Courses</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {courses.map((course) => (
                  <Link
                    href={{
                      pathname: "/userdashboard/[slug]",
                      query: { slug: course.slug, courseId: course.id },
                    }}
                    key={course.id}
                  >
                    <div className="relative p-4 cursor-pointer rounded-md hover:shadow-sm transition">
                      <img
                        src={imgFor(course)}
                        alt={course.title}
                        className="h-50 w-50 object-cover mb-6"
                      />
                      <h3 className="text-lg font-bold">{course.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
        <Footer />
      </div>
    </KailashLayout>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getServerSideProps(ctx: any) {
  const session = (await getServerSession(
    ctx.req,
    ctx.res,
    authOptions
  )) as Session & {
    accessToken?: string;
    idToken?: string;
  };

  if (!session?.user?.email) {
    const callbackUrl = encodeURIComponent(ctx.resolvedUrl || "/userdashboard");
    return {
      redirect: {
        destination: `/signin-redirect?callbackUrl=${callbackUrl}`,
        permanent: false,
      },
    };
  }

  const email = session.user.email as string;
  const url = `${process.env.SHIVA_KAILASH_API_PATH}/usercourses?email=${encodeURIComponent(
    email
  )}`;

  let courses: Course[] = [];
  let authError = false;

  async function fetchCourses(idToken: string | undefined) {
    return fetch(url, {
      headers: {
        Authorization: `Bearer ${idToken}`,
        "x-api-key": process.env.SHIVA_KAILASH_API_KEY!,
      },
    });
  }

  try {
    // First try (idToken should already be refreshed by NextAuth's jwt callback)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let res = await fetchCourses((session as any).idToken);

    // Optional one-time retry on 401/403 in case of a tight expiry race
    if (res.status === 401 || res.status === 403) {
      const refreshed = (await getServerSession(
        ctx.req,
        ctx.res,
        authOptions
      )) as Session & { idToken?: string };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      res = await fetchCourses(refreshed?.idToken ?? (session as any).idToken);
    }

    if (res.ok) {
      const raw = await res.json();
      const payload =
        raw?.courses ??
        (typeof raw?.body === "string" ? JSON.parse(raw.body)?.courses : null);

      if (Array.isArray(payload)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        courses = payload.map((c: any) => ({
          id: String(c.courseId ?? ""),
          title: String(c.title ?? ""),
          productImage: c.productImage ?? null,
          slug: c.slug ?? null,
        }));
      }
    } else if (res.status === 401 || res.status === 403) {
      authError = true; // drive the proper UI state
    } else {
      console.error("Failed to fetch user courses:", await res.text());
    }
  } catch (e) {
    console.error("Error fetching user courses:", e);
  }

  return {
    props: {
      user: {
        name: (session.user?.name as string) ?? null,
        email,
      },
      courses,
      authError,
    },
  };
}
