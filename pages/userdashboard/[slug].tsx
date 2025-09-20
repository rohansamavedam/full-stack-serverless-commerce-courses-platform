/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";
import LoadingSpinner from "@/components/loadingspinner";
import Link from "next/link";
import type { GetServerSideProps } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { useSession } from "next-auth/react";

type Video = { id?: string; title: string; duration?: string };
type Module = { title: string; totalVideos?: number; videos: Video[] };
type Course = {
  id: string;
  slug: string;
  title: string;
  totalModules?: number;
  totalVideos?: number;
  modules?: Module[];
};

export default function UserCourseSlug() {
  const router = useRouter();
  const { isBannerVisible } = useBanner();
  const { data: session, status } = useSession(); // <-- ID token lives here
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  const slug = Array.isArray(router.query.slug) ? router.query.slug[0] : router.query.slug;
  const courseId = Array.isArray(router.query.courseId) ? router.query.courseId[0] : router.query.courseId;

  const [loadingCourse, setLoadingCourse] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);

  const [expandAll, setExpandAll] = useState(false);
  const modulesRef = useRef<HTMLDivElement | null>(null);

  const [selectedModuleIdx, setSelectedModuleIdx] = useState<number | null>(null);
  const [selectedVideoIdx, setSelectedVideoIdx] = useState<number | null>(null);

  const [playerUrl, setPlayerUrl] = useState<string | null>(null);
  const [loadingVideo, setLoadingVideo] = useState(false);

  const getGlobalLessonNumber = (c: Course, mIdx: number, vIdx: number) => {
    const mods = c.modules ?? [];
    let countBefore = 0;
    for (let i = 0; i < mIdx; i++) countBefore += mods[i]?.videos?.length ?? 0;
    return countBefore + vIdx + 1;
  };

  const makeLessonKey = (c: Course, mIdx: number, vIdx: number) => {
    const n = getGlobalLessonNumber(c, mIdx, vIdx);
    return `lesson-${n}.mp4`;
  };

  useEffect(() => {
    if (!modulesRef.current) return;
    const detailsEls = modulesRef.current.querySelectorAll<HTMLDetailsElement>("details");
    detailsEls.forEach((el) => (el.open = expandAll));
  }, [expandAll]);

  // Wait until session is loaded so we have idToken for protected APIs
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const idToken = (session as any)?.idToken as string | undefined;
  const apiKey = process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY;

  // Fetch course by courseId (protected)
  useEffect(() => {
    const run = async () => {
      if (!slug || !courseId) return;
      if (status === "loading") return; // wait for session
      setLoadingCourse(true);
      setAccessDenied(false);

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/course?courseId=${encodeURIComponent(courseId)}`,
          {
            headers: {
              ...(apiKey ? { "x-api-key": apiKey } : {}),
              ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
            },
          }
        );
        if (!res.ok) throw new Error("Failed to fetch course");
        const data = await res.json();
        const fetched: Course =
          data?.course ?? (typeof data?.body === "string" ? JSON.parse(data.body)?.course : null);

        if (!fetched || fetched.slug !== slug) {
          setAccessDenied(true);
          setCourse(null);
          setLoadingCourse(false);
          return;
        }

        setCourse(fetched);

        const hasFirst = (fetched.modules?.[0]?.videos?.length ?? 0) > 0;
        if (hasFirst) {
          setSelectedModuleIdx(0);
          setSelectedVideoIdx(0);
        } else {
          setSelectedModuleIdx(null);
          setSelectedVideoIdx(null);
        }
      } catch (e) {
        console.error(e);
        setAccessDenied(true);
        setCourse(null);
      } finally {
        setLoadingCourse(false);
      }
    };

    run();
  }, [slug, courseId, status, idToken, apiKey]);

  // Load signed URL for selected lesson (protected)
  useEffect(() => {
    const loadVideo = async () => {
      if (!course || selectedModuleIdx == null || selectedVideoIdx == null) {
        setPlayerUrl(null);
        return;
      }
      if (status === "loading") return;

      setLoadingVideo(true);
      try {
        const key = makeLessonKey(course, selectedModuleIdx, selectedVideoIdx);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/courseplay?courseId=${encodeURIComponent(
            course.id
          )}&key=${encodeURIComponent(key)}`,
          {
            headers: {
              ...(apiKey ? { "x-api-key": apiKey } : {}),
              ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
            },
          }
        );
        if (!res.ok) throw new Error("Failed to get signed URL");
        const data = await res.json();
        const url = data?.url ?? (typeof data?.body === "string" ? JSON.parse(data.body)?.url : null);
        setPlayerUrl(url || null);
      } catch (e) {
        console.error(e);
        setPlayerUrl(null);
      } finally {
        setLoadingVideo(false);
      }
    };

    loadVideo();
  }, [course, selectedModuleIdx, selectedVideoIdx, status, idToken, apiKey]);

  const playLesson = (mIdx: number, vIdx: number) => {
    setSelectedModuleIdx(mIdx);
    setSelectedVideoIdx(vIdx);
  };

  if (!slug || status === "loading") return <LoadingSpinner />;

  if (loadingCourse) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        <LoadingSpinner />
      </div>
    );
  }

  if (accessDenied || !course) {
    return (
      <KailashLayout isOpacityEnabled={true}>
        <div
          className="flex flex-col items-center justify-center px-6 py-10 text-center"
          style={{ minHeight: `calc(100vh - ${headerOffset})` }}
        >
          <h1 className="text-xl font-semibold mb-3">You don’t have access to this course</h1>
          <p className="text-sm text-gray-600 mb-6">
            If you believe this is a mistake, please make sure you’re signed in with the same email you used to purchase.
          </p>
          <Link href="/courses" className="underline text-sm">
            Explore Courses
          </Link>
          <Footer />
        </div>
      </KailashLayout>
    );
  }

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        <div className="px-4 md:px-8 lg:px-12 pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/userdashboard" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                ← Back
              </Link>
              <h1 className="text-lg md:text-xl font-semibold">{course.title}</h1>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-gray-600">
                {(course.totalModules ?? course.modules?.length ?? 0)} sections • {(course.totalVideos ?? 0)} lessons
              </span>
              <button onClick={() => setExpandAll((prev) => !prev)} className="text-blue-600 hover:underline">
                {expandAll ? "Collapse all" : "Expand all"}
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 px-4 md:px-8 lg:px-12 py-6">
          <aside className="lg:col-span-4">
            <div ref={modulesRef} className="space-y-2">
              {(course.modules ?? []).map((m, mIdx) => (
                <details key={`${m.title}-${mIdx}`} className="border border-gray-200 rounded-md bg-white">
                  <summary className="cursor-pointer select-none px-4 py-3 flex items-center justify-between">
                    <span className="font-medium">{m.title}</span>
                    <span className="text-xs text-gray-500">{m.totalVideos ?? m.videos?.length ?? 0} lessons</span>
                  </summary>
                  <ul className="px-4 pb-3 pt-1">
                    {(m.videos ?? []).map((v, vIdx) => {
                      const isActive = mIdx === selectedModuleIdx && vIdx === selectedVideoIdx;
                      return (
                        <li
                          key={`${mIdx}-${vIdx}-${v.id ?? v.title}`}
                          className={`flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0 ${
                            isActive ? "bg-gray-50" : ""
                          }`}
                        >
                          <button
                            className="flex items-center gap-2 text-left text-sm hover:underline"
                            onClick={() => playLesson(mIdx, vIdx)}
                          >
                            <span aria-hidden>▶️</span>
                            <span>{v.title}</span>
                          </button>
                          <span className="text-xs text-gray-500">{v.duration}</span>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ))}
            </div>
          </aside>

          <section className="lg:col-span-8">
            <div className="w-full aspect-video bg-black rounded-md overflow-hidden flex items-center justify-center">
              {loadingVideo ? (
                <LoadingSpinner />
              ) : playerUrl ? (
                <video key={playerUrl} controls className="w-full h-full">
                  <source src={playerUrl} />
                </video>
              ) : (
                <div className="text-white text-sm">Select a lesson to begin</div>
              )}
            </div>
          </section>
        </div>

        <Footer />
      </div>
    </KailashLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const session = await getServerSession(ctx.req, ctx.res, authOptions);
  if (!session?.user?.email) {
    const callbackUrl = encodeURIComponent(ctx.resolvedUrl || "/userdashboard");
    return {
      redirect: { destination: `/signin-redirect?callbackUrl=${callbackUrl}`, permanent: false },
    };
  }
  return { props: {} };
};
