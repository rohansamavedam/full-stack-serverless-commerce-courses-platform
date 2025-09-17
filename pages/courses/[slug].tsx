// pages/courses/[slug].tsx
import { useRouter } from "next/router";
import Link from "next/link";
import { useMemo, useEffect, useRef, useState } from "react";
import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";
import { useShop } from "@/context/shopContext";
import CourseBuyNow from "@/components/coursebuynow";

// ---------------- Types ----------------
type CourseVideo = {
  id: string;
  title: string;
  duration: string; // "12:34"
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

// ---------------- Page ----------------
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

  // Make sure we treat courses as a typed array (no `any`)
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

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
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
            {/* Hero banner */}
            <section className="relative w-full h-[196px] md:h-[240px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={course.coverImage || "/placeholder.png"}
                alt={course.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50" />

              {/* Breadcrumb */}
              <div className="absolute top-4 left-5 z-20 text-xs text-white">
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

              <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4 pt-12 md:pt-0">
                <h1 className="text-white text-2xl md:text-3xl font-semibold">
                  {course.title}
                </h1>
                {course.titleDescription ? (
                  <p className="text-gray-200 max-w-3xl mt-2 text-sm md:text-base">
                    {course.titleDescription}
                  </p>
                ) : null}
                <CourseBuyNow course={course} />
              </div>
            </section>

            {/* Page content */}
            <main className="flex-grow px-4 md:px-10 lg:px-20 py-10 text-black">
              <div className="max-w-4xl mx-auto flex flex-col items-center">
                {course.introVideoUrl && (
                  <div id="intro" className="w-full flex justify-center">
                    <div className="relative w-full max-w-[80%] aspect-video bg-black rounded-md overflow-hidden">
                      <video
                        src={course.introVideoUrl}
                        controls
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                )}

                {course.description && (
                  <div className="mt-6 w-full max-w-3xl text-md leading-relaxed">
                    {course.description}
                  </div>
                )}
                <div className="mt-8 w-full max-w-3xl text-left flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold mb-2">Content</h2>
                    <div className="text-xs text-black/70">
                      {(course.totalModules ?? 0)} sections • {(course.totalVideos ?? 0)} lessons
                    </div>
                  </div>

                  {(course.modules?.length ?? 0) > 0 && (
                    <button
                      onClick={() => setExpandAll((prev) => !prev)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      {expandAll ? "Collapse all" : "Expand all"}
                    </button>
                  )}
                </div>

                <div className="mt-6 w-full max-w-3xl" ref={modulesRef}>
                  {(course.modules ?? []).map((m, i) => (
                    <details
                      key={`${m.title}-${i}`}
                      className="border border-gray-300 rounded-md bg-white"
                    >
                      <summary className="cursor-pointer select-none px-4 py-3 flex items-center justify-between">
                        <span className="font-medium">{m.title}</span>
                        <span className="text-xs text-black/60">
                          {m.totalVideos} lessons
                        </span>
                      </summary>

                      <ul className="px-4 pb-3 pt-1">
                        {m.videos.map((v) => (
                          <li
                            key={v.id}
                            className="flex items-center justify-between py-2 border-b border-gray-200 last:border-b-0"
                          >
                            <div className="flex items-center gap-2">
                              <span aria-hidden>🔒</span>
                              <span className="text-sm">{v.title}</span>
                            </div>
                            <span className="text-xs text-black/60">{v.duration}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
                <div className="mt-8 w-full max-w-3xl text-left flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold mb-2">Note</h2>
                    <div className="text-xs text-black/70">
                      Complete your purchase and sign up or log in with the same email address to access your course in the dashboard.
                    </div>
                  </div>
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
