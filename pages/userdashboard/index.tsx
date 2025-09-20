/* eslint-disable @next/next/no-img-element */
import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import Link from "next/link";
import { Session } from "next-auth";

export default function UserDashboard({ user, courses }) {
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  const imgFor = (c) => c.productImage || "/placeholder.png";

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        {/* Main Content */}
        <div className="flex-grow px-20 py-10">
          {/* Greeting */}
          <h1 className="text-2xl font-semibold">Welcome, {user?.name || "Seeker"}</h1>
          <p className="mt-1 text-sm text-gray-600 italic">
            Your journey begins here. Signed in as {user?.email ?? "—"}.
          </p>

          {/* Divider */}
          <div className="mt-6 border-t border-gray-200" />

          {/* Courses */}
          {courses.length === 0 ? (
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

export async function getServerSideProps(ctx) {
  const session = (await getServerSession(ctx.req, ctx.res, authOptions)) as Session & {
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

  const email = session.user.email;
  const idToken = session.idToken;
  const url = `${process.env.SHIVA_KAILASH_API_PATH}/usercourses?email=${encodeURIComponent(email)}`;

  let courses = [];

  console.log(session)

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${idToken}`, 
        "x-api-key": process.env.SHIVA_KAILASH_API_KEY!,
      },
    });

    if (res.ok) {
      const raw = await res.json();
      const payload =
        raw?.courses ??
        (typeof raw?.body === "string" ? JSON.parse(raw.body)?.courses : null);

      if (Array.isArray(payload)) {
        courses = payload.map((c) => ({
          id: String(c.courseId ?? ""),
          title: String(c.title ?? ""),
          productImage: c.productImage ?? null,
          slug: c.slug ?? null,
        }));
      }
    } else {
      console.error("Failed to fetch user courses:", await res.text());
    }
  } catch (e) {
    console.error("Error fetching user courses:", e);
  }

  return {
    props: {
      user: {
        name: session.user?.name ?? null,
        email,
      },
      courses,
    },
  };
}
