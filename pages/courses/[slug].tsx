// pages/courses/[slug].tsx
import { useRouter } from "next/router";
import Link from "next/link";
import Head from "next/head";
import { useMemo, useEffect, useRef, useState } from "react";
import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";
import { useShop } from "@/context/shopContext";
import CourseBuyNow from "@/components/coursebuynow";

type CourseVideo = {
  id: string;
  title: string;
  duration: string;
};

type CourseModule = {
  title: string;
  totalVideos: number;
  videos: CourseVideo[];
};

type Course = {
  id: string;
  slug: string;
  title: string;
  price: number;
  titleDescription?: string;
  description?: string;
  productImage?: string;
  coverImage?: string;
  introVideoUrl?: string;
  totalModules?: number;
  totalVideos?: number;
  modules?: CourseModule[];
};

export default function CoursePage() {
  const router = useRouter();
  const { courses } = useShop();
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  // slug from route
  const slugParam = router.query.slug;
  const slug = useMemo(
    () => (Array.isArray(slugParam) ? slugParam[0] : slugParam),
    [slugParam]
  );

  // typed list
  const courseList: Course[] = Array.isArray(courses) ? (courses as Course[]) : [];

  // find course by slug
  const course: Course | undefined = useMemo(() => {
    if (!slug || courseList.length === 0) return undefined;
    return courseList.find((c) => c.slug === slug);
  }, [slug, courseList]);

  // Expand/Collapse all
  const [expandAll, setExpandAll] = useState(false);
  const modulesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!modulesRef.current) return;
    const detailsEls = modulesRef.current.querySelectorAll<HTMLDetailsElement>("details");
    detailsEls.forEach((el) => {
      el.open = expandAll;
    });
  }, [expandAll]);

  // Guard while router not ready
  if (!slug) return null;

  // ----- SEO / OG bits (only for course id "0") -----
  const isPrimaryCourse = course?.id === "0";
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://shivakailash.com";

  const og = isPrimaryCourse && course
    ? {
        title: course.title || "Quit porn, attain sexual mastery",
        description:
          course.description ||
          course.titleDescription ||
          "Break free from porn, master your energy, and transform your life.",
        url: `${baseUrl}/courses/${course.slug}`,
        image:
          "https://shivakailash-courses-images.s3.us-east-1.amazonaws.com/shiva-sr-image.jpg",
      }
    : null;

  return (
    <KailashLayout isOpacityEnabled={true}>
      {/* Only render these head tags when course id === "0" */}
      {og && (
        <Head>
          <title key="title">{og.title}</title>
          <meta
            name="description"
            content={og.description}
            key="description"
          />
          <link rel="canonical" href={og.url} key="canonical" />

          <meta property="og:type" content="product" key="og:type" />
          <meta property="og:title" content={og.title} key="og:title" />
          <meta
            property="og:description"
            content={og.description}
            key="og:description"
          />
          <meta property="og:url" content={og.url} key="og:url" />
          <meta property="og:image" content={og.image} key="og:image" />

          <meta
            name="twitter:card"
            content="summary_large_image"
            key="twitter:card"
          />
          <meta name="twitter:title" content={og.title} key="twitter:title" />
          <meta
            name="twitter:description"
            content={og.description}
            key="twitter:description"
          />
          <meta name="twitter:image" content={og.image} key="twitter:image" />
        </Head>
      )}

      <div
        className="flex flex-col"
        style={{ minHeight: `calc(100vh - ${headerOffset})` }}
      >
        {!course ? (
          <div className="px-6 md:px-20 py-10">
            <p>Course not found.</p>
            <button
              className="mt-4 underline text-sm"
              onClick={() => router.push("/courses")}
            >
              Back to Courses
            </button>
          </div>
        ) : (
          <>
            {/* ---------- Hero banner ---------- */}
            <section className="relative w-full h-[196px] md:h-[240px]">
              <img
                src={course.coverImage || "/placeholder.png"}
                alt={course.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

              {/* Breadcrumb */}
              <div className="absolute top-4 left-5 z-20 text-xs text-white/90">
                <nav className="flex items-center space-x-1">
                  <Link href="/courses" className="hover:underline">
                    Courses
                  </Link>
                  <span>/</span>
                  <Link href={`/courses/${course.slug}`} className="hover:underline">
                    {course.title}
                  </Link>
                </nav>
              </div>

              {/* Title & CTA */}
              <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
                <h1 className="text-white text-2xl md:text-3xl font-semibold">
                  {course.title}
                </h1>

                {course.titleDescription && (
                  <p className="text-gray-200/95 max-w-3xl mt-2 text-sm md:text-base">
                    {course.titleDescription}
                  </p>
                )}

                <div className="mt-2 text-[11px] md:text-xs uppercase tracking-wider text-white/80">
                  Lifetime Access
                </div>

                <div className="mt-3">
                  <CourseBuyNow course={course} />
                </div>
              </div>
            </section>

            {/* ---------- Page content ---------- */}
            <main className="flex-grow px-4 md:px-10 lg:px-20 py-10 text-black">
              <div className="max-w-5xl mx-auto flex flex-col items-center">
                {/* ---------- Intro Video ---------- */}
                {course.introVideoUrl && (
                  <div id="intro" className="w-full flex justify-center mb-10">
                    <div className="relative w-full max-w-[80%] aspect-video rounded-xl overflow-hidden shadow-md ring-1 ring-black/5 bg-black">
                      <video
                        src={course.introVideoUrl}
                        controls
                        className="w-full h-full"
                      />
                      <div className="absolute top-2 left-2 bg-white/90 text-gray-800 text-[11px] font-medium px-2 py-0.5 rounded">
                        Preview this course
                      </div>
                    </div>
                  </div>
                )}

                <div className="w-full max-w-3xl mt-4 bg-white/20 backdrop-blur-sm rounded-xl shadow-md p-6 sm:p-8">
                  {/* ----- About the Course ----- */}
                  {course.description && (
                    <section>
                      <h2 className="text-lg md:text-xl font-semibold mb-2">
                        About the course
                      </h2>
                      <p className="text-[15px] md:text-base leading-relaxed text-gray-800">
                        {course.description}
                      </p>
                    </section>
                  )}

                  <div className="my-6 h-px bg-black/10" />

                  {/* ----- Content / Modules ----- */}
                  <section>
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-semibold mb-1">
                          Content
                        </h2>
                        <div className="text-xs text-black/70">
                          {(course.totalModules ?? 0)} sections •{" "}
                          {(course.totalVideos ?? 0)} lessons
                        </div>
                      </div>

                      {(course.modules?.length ?? 0) > 0 && (
                        <button
                          onClick={() => setExpandAll((prev) => !prev)}
                          className="text-xs text-indigo-600 hover:text-indigo-700 hover:underline transition"
                        >
                          {expandAll ? "Collapse all" : "Expand all"}
                        </button>
                      )}
                    </div>

                    <div className="mt-5 w-full" ref={modulesRef}>
                      {(course.modules ?? []).map((m, i) => (
                        <details
                          key={`${m.title}-${i}`}
                          className="group border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden mb-3"
                        >
                          <summary className="cursor-pointer select-none px-4 sm:px-5 py-3 flex items-center justify-between">
                            <span className="font-medium text-gray-900">
                              {m.title}
                            </span>
                            <span className="text-xs text-black/60">
                              {m.totalVideos} lessons
                            </span>
                          </summary>

                          <ul className="px-4 sm:px-5 pb-3 pt-1">
                            {m.videos.map((v) => (
                              <li
                                key={v.id}
                                className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0"
                              >
                                <div className="flex items-center gap-2">
                                  <span aria-hidden>🔒</span>
                                  <span className="text-sm text-gray-800">
                                    {v.title}
                                  </span>
                                </div>
                                <span className="text-xs text-black/60">
                                  {v.duration}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </main>

            <Footer />
          </>
        )}
      </div>
    </KailashLayout>
  );
}
