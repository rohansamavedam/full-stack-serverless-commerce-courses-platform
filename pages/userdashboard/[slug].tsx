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
import {
  ChevronDown,
  Lock,
  Play,
  Loader2,
  Video as VideoIcon,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import React from "react";

type Video = {
  id?: string;
  title: string;
  duration?: string;
  key?: string; // 👈 NEW: use the actual S3 key from backend when available
};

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
  const { data: session, status } = useSession();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  const slug = Array.isArray(router.query.slug)
    ? router.query.slug[0]
    : router.query.slug;
  const courseId = Array.isArray(router.query.courseId)
    ? router.query.courseId[0]
    : router.query.courseId;

  const [loadingCourse, setLoadingCourse] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);

  const [expandAll, setExpandAll] = useState(false);
  const [selectedModuleIdx, setSelectedModuleIdx] = useState<number | null>(
    null
  );
  const [selectedVideoIdx, setSelectedVideoIdx] = useState<number | null>(null);

  const [playerUrl, setPlayerUrl] = useState<string | null>(null);
  const [loadingVideo, setLoadingVideo] = useState(false);

  const [modulesOpen, setModulesOpen] = useState(false); // mobile drawer

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const idToken = (session as any)?.idToken as string | undefined;
  const apiKey = process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY;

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

  // ---------- Client-side auth guard ----------
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (status === "unauthenticated") {
      const callbackUrl = encodeURIComponent(router.asPath || "/userdashboard");
      router.replace(`/signin-redirect?callbackUrl=${callbackUrl}`);
    }
  }, [status, router]);

  // Fetch course by courseId (protected)
  useEffect(() => {
    const run = async () => {
      if (!slug || !courseId) return;
      if (status === "loading") return;
      if (status === "unauthenticated") return; // client-side guard will redirect

      setLoadingCourse(true);
      setAccessDenied(false);

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/course?courseId=${encodeURIComponent(
            courseId
          )}`,
          {
            headers: {
              ...(apiKey ? { "x-api-key": apiKey } : {}),
              ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
            },
          }
        );

        // If auth failed, redirect to signin with callback to this page
        if (res.status === 401 || res.status === 403) {
          const callbackUrl = encodeURIComponent(
            router.asPath || "/userdashboard"
          );
          router.replace(`/signin-redirect?callbackUrl=${callbackUrl}`);
          return;
        }

        if (!res.ok) {
          throw new Error("Failed to fetch course");
        }

        const data = await res.json();
        const fetched: Course =
          data?.course ??
          (typeof data?.body === "string" ? JSON.parse(data.body)?.course : null);

        // Slug mismatch or no course → true access denial
        if (!fetched || fetched.slug !== slug) {
          setAccessDenied(true);
          setCourse(null);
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
  }, [slug, courseId, status, idToken, apiKey, router]);

  // Load signed URL for selected lesson (protected)
  useEffect(() => {
    const loadVideo = async () => {
      if (!course || selectedModuleIdx == null || selectedVideoIdx == null) {
        setPlayerUrl(null);
        return;
      }
      if (status === "loading") return;
      if (status === "unauthenticated") return; // client-side guard will redirect

      setLoadingVideo(true);
      try {
        const video =
          course.modules?.[selectedModuleIdx]?.videos?.[selectedVideoIdx];

        if (!video) {
          setPlayerUrl(null);
          setLoadingVideo(false);
          return;
        }

        // 👇 IMPORTANT: use the explicit key from backend (e.g. "lesson-0.mp4")
        // and fall back to the old sequence-based pattern if key is missing.
        const key =
          video.key ?? makeLessonKey(course, selectedModuleIdx, selectedVideoIdx);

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

        // If auth failed, redirect to signin
        if (res.status === 401 || res.status === 403) {
          const callbackUrl = encodeURIComponent(
            router.asPath || "/userdashboard"
          );
          router.replace(`/signin-redirect?callbackUrl=${callbackUrl}`);
          return;
        }

        if (!res.ok) {
          throw new Error("Failed to get signed URL");
        }

        const data = await res.json();
        const url =
          data?.url ??
          (typeof data?.body === "string" ? JSON.parse(data.body)?.url : null);
        setPlayerUrl(url || null);
      } catch (e) {
        console.error(e);
        setPlayerUrl(null);
      } finally {
        setLoadingVideo(false);
      }
    };

    loadVideo();
  }, [
    course,
    selectedModuleIdx,
    selectedVideoIdx,
    status,
    idToken,
    apiKey,
    router,
  ]);

  const playLesson = (mIdx: number, vIdx: number) => {
    setSelectedModuleIdx(mIdx);
    setSelectedVideoIdx(vIdx);
    setModulesOpen(false); // close drawer on mobile
  };

  // ---------- UI STATES ----------

  // If slug is missing or auth status still loading, show spinner
  if (!slug || status === "loading") {
    return (
      <PageShell headerOffset={headerOffset}>
        <Centered>
          <LoadingSpinner />
        </Centered>
      </PageShell>
    );
  }

  // While the client-side auth guard is redirecting, keep something minimal on screen
  if (status === "unauthenticated") {
    return (
      <PageShell headerOffset={headerOffset}>
        <Centered>
          <p className="text-sm text-gray-500">Redirecting to sign in…</p>
        </Centered>
      </PageShell>
    );
  }

  if (loadingCourse) {
    return (
      <PageShell headerOffset={headerOffset}>
        <div className="px-4 md:px-8 lg:px-12 pt-6 space-y-6">
          <Breadcrumb />
          <CourseHeaderSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <ModuleSkeleton />
            </div>
            <div className="lg:col-span-8">
              <PlayerSkeleton />
            </div>
          </div>
        </div>
        <Footer />
      </PageShell>
    );
  }

  if (accessDenied || !course) {
    return (
      <PageShell headerOffset={headerOffset}>
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <Lock className="h-10 w-10 text-gray-400 mb-3" />
          <h1 className="text-xl font-semibold mb-2">
            You don’t have access to this course
          </h1>
          <p className="text-sm text-gray-600 mb-6 max-w-md">
            If you believe this is a mistake, make sure you’re signed in with the
            same email you used to purchase.
          </p>
          <div className="flex gap-4 items-center">
            <Link href="/userdashboard" className="underline text-sm">
              Back to Dashboard
            </Link>
            <Link href="/courses" className="underline text-sm">
              Explore Courses
            </Link>
          </div>
        </div>
        <Footer />
      </PageShell>
    );
  }

  const totalModules =
    course.totalModules ?? course.modules?.length ?? 0;
  const totalVideos =
    course.totalVideos ??
    (course.modules ?? []).reduce(
      (acc, m) => acc + (m.videos?.length ?? 0),
      0
    );

  const currentTitle =
    selectedModuleIdx != null && selectedVideoIdx != null
      ? course.modules?.[selectedModuleIdx]?.videos?.[selectedVideoIdx]?.title ??
        ""
      : "";

  return (
    <PageShell headerOffset={headerOffset}>
      <div className="px-4 md:px-8 lg:px-12 pt-6">
        <Breadcrumb courseTitle={course.title} />

        <div className="flex items-center justify-between mt-2">
          <div className="flex flex-col">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              {course.title}
            </h1>
            <span className="mt-1 text-xs md:text-sm text-gray-600">
              {totalModules} sections • {totalVideos} lessons
            </span>
          </div>

          {/* Mobile: open/close modules drawer */}
          <button
            className="lg:hidden inline-flex items-center gap-2 text-sm px-3 py-2 rounded-md border border-gray-200 hover:bg-gray-50 transition"
            onClick={() => setModulesOpen((s) => !s)}
            aria-label="Toggle modules"
          >
            {modulesOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
            Modules
          </button>

          {/* Desktop: expand/collapse all */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => setExpandAll((prev) => !prev)}
              className="text-sm text-indigo-600 hover:text-indigo-700 underline"
            >
              {expandAll ? "Collapse all" : "Expand all"}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 px-0 md:px-8 lg:px-12 py-4 md:py-6">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block lg:col-span-4">
          <ModulePanel
            course={course}
            selectedModuleIdx={selectedModuleIdx}
            selectedVideoIdx={selectedVideoIdx}
            onPlay={playLesson}
            expandAll={expandAll}
          />

          {/* Private message card */}
          <div className="mt-4">
            <PrivateMessageCard
              courseId={course.id}
              courseTitle={course.title}
              userEmail={(session?.user?.email as string) || ""}
              idToken={idToken}
              apiKey={apiKey}
            />
          </div>
        </aside>

        {/* Mobile drawer */}
        <MobileDrawer open={modulesOpen} onClose={() => setModulesOpen(false)}>
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-medium text-gray-900">Modules</h2>
              <button
                onClick={() => setExpandAll((p) => !p)}
                className="text-xs text-indigo-600 hover:text-indigo-700 underline"
              >
                {expandAll ? "Collapse all" : "Expand all"}
              </button>
            </div>
            <ModulePanel
              course={course}
              selectedModuleIdx={selectedModuleIdx}
              selectedVideoIdx={selectedVideoIdx}
              onPlay={playLesson}
              expandAll={expandAll}
            />

            {/* Private message card (compact) */}
            <div className="mt-4">
              <PrivateMessageCard
                courseId={course.id}
                courseTitle={course.title}
                userEmail={(session?.user?.email as string) || ""}
                compact
                idToken={idToken}
                apiKey={apiKey}
              />
            </div>
          </div>
        </MobileDrawer>

        {/* Player */}
        <section className="lg:col-span-8 px-4 md:px-0">
          {/* Now Playing */}
          <div className="mb-3">
            {currentTitle ? (
              <div className="text-xs md:text-sm text-gray-600 inline-flex items-center gap-2">
                <Play className="h-3.5 w-3.5" />
                <span className="truncate max-w-[85vw] md:max-w-none">
                  Now Playing: {currentTitle}
                </span>
              </div>
            ) : (
              <div className="text-xs md:text-sm text-gray-500 inline-flex items-center gap-2">
                <VideoIcon className="h-3.5 w-3.5" /> Select a lesson to begin
              </div>
            )}
          </div>

          <div className="w-full aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center shadow-sm relative z-0">
            {loadingVideo ? (
              <div className="flex items-center gap-2 text-white text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading video…
              </div>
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
    </PageShell>
  );
}

/* ---------- Layout primitives ---------- */

function PageShell({
  headerOffset,
  children,
}: {
  headerOffset: string;
  children: React.ReactNode;
}) {
  return (
    <KailashLayout isOpacityEnabled={true}>
      <div
        className="flex flex-col"
        style={{ minHeight: `calc(100vh - ${headerOffset})` }}
      >
        {children}
      </div>
    </KailashLayout>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex items-center justify-center"
      style={{ minHeight: "50vh" }}
    >
      {children}
    </div>
  );
}

function Breadcrumb({ courseTitle }: { courseTitle?: string }) {
  return (
    <div className="text-sm text-gray-600">
      <Link href="/userdashboard" className="hover:underline">
        Dashboard
      </Link>
      <span className="mx-2 text-gray-400">/</span>
      {courseTitle ? (
        <span className="text-gray-800">{courseTitle}</span>
      ) : (
        <span>Course</span>
      )}
    </div>
  );
}

/* ---------- Modules Panel ---------- */
type ModulePanelProps = {
  course: Course;
  selectedModuleIdx: number | null;
  selectedVideoIdx: number | null;
  onPlay: (mIdx: number, vIdx: number) => void;
  expandAll: boolean;
};

const ModulePanel = ({
  course,
  selectedModuleIdx,
  selectedVideoIdx,
  onPlay,
  expandAll,
}: ModulePanelProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    const detailsEls =
      rootRef.current.querySelectorAll<HTMLDetailsElement>("details");
    detailsEls.forEach((el) => (el.open = expandAll));
  }, [expandAll]);

  return (
    <div ref={rootRef} className="space-y-3">
      {(course.modules ?? []).map((m, mIdx) => (
        <details
          key={`${m.title}-${mIdx}`}
          className="group border border-gray-200 rounded-lg bg-white shadow-sm"
        >
          <summary className="cursor-pointer select-none px-4 py-3 flex items-center justify-between">
            <span className="font-medium text-gray-900">{m.title}</span>
            <span className="flex items-center gap-2 text-xs text-gray-500">
              {(m.totalVideos ?? m.videos?.length ?? 0)} lessons
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </span>
          </summary>
          <ul className="px-4 pb-3 pt-1">
            {(m.videos ?? []).map((v, vIdx) => {
              const isActive =
                mIdx === selectedModuleIdx && vIdx === selectedVideoIdx;
              return (
                <li
                  key={`${mIdx}-${vIdx}-${v.id ?? v.title}`}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0"
                >
                  <button
                    className={`flex items-center gap-2 text-left text-sm transition ${
                      isActive
                        ? "text-indigo-700 font-medium"
                        : "text-gray-800 hover:underline"
                    }`}
                    onClick={() => onPlay(mIdx, vIdx)}
                  >
                    <Play
                      className={`h-4 w-4 ${
                        isActive ? "fill-indigo-700" : ""
                      }`}
                    />
                    <span className="truncate">{v.title}</span>
                  </button>
                  <span className="text-xs text-gray-500">{v.duration}</span>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
};

/* ---------- Private Message Card ---------- */
function PrivateMessageCard({
  courseId,
  courseTitle,
  userEmail,
  compact = false,
  idToken,
  apiKey,
}: {
  courseId: string;
  courseTitle: string;
  userEmail: string;
  compact?: boolean;
  idToken?: string;
  apiKey?: string;
}) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [hasSent, setHasSent] = useState(false); // true if backend says already sent OR after successful POST
  const [error, setError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  const apiBase = process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH;

  // On mount: check with backend if message already exists
  useEffect(() => {
    if (!apiBase || !courseId || !userEmail) {
      setInitialLoading(false);
      return;
    }

    const run = async () => {
      try {
        const url = `${apiBase}/course-private-message?courseId=${encodeURIComponent(
          courseId
        )}`;

        const res = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            ...(apiKey ? { "x-api-key": apiKey } : {}),
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
          },
        });

        // If API ever chooses to signal via 409
        if (res.status === 409) {
          setHasSent(true);
          setInitialLoading(false);
          return;
        }

        if (!res.ok) {
          console.warn(
            "[PM] GET /course-private-message not ok",
            res.status
          );
          setInitialLoading(false);
          return;
        }

        const data = (await res.json().catch(() => ({})));

        // Our Lambda returns { sent: true/false, ... }.
        // Also be tolerant to possible future shapes.
        const has =
          data?.sent === true || // <-- IMPORTANT: check Lambda's `sent` flag
          data?.hasMessage === true ||
          data?.alreadySent === true ||
          (data?.item && Object.keys(data.item).length > 0) ||
          (Array.isArray(data?.items) && data.items.length > 0);

        if (has) {
          setHasSent(true);
        }
      } catch (err) {
        console.error("[PM] GET error:", err);
      } finally {
        setInitialLoading(false);
      }
    };

    run();
  }, [apiBase, courseId, userEmail, idToken, apiKey]);

  const canSubmit =
    !initialLoading &&
    !sending &&
    !hasSent &&
    !!userEmail &&
    message.trim().length >= 5 &&
    message.length <= 1500;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    if (!apiBase) {
      setError("API is not configured. Please try again later.");
      return;
    }

    setSending(true);
    setError(null);

    try {
      const payload = {
        courseId,
        courseTitle,
        message: message.trim(),
      };

      const res = await fetch(`${apiBase}/course-private-message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "x-api-key": apiKey } : {}),
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const body = (await res.json().catch(() => ({})));

      if (!res.ok || body?.ok === false) {
        // If backend says this course already has a message, flip into "sent" state
        if (
          res.status === 409 ||
          body?.code === "ALREADY_SENT" ||
          body?.error === "Message already sent for this course"
        ) {
          setHasSent(true);
          setError(null);
          return;
        }

        const msg = body?.error || "Failed to send message.";
        setError(msg);
        return;
      }

      // once sent successfully, lock it and show the info state
      setHasSent(true);
      setError(null);
    } catch (err) {
      console.error("[PM] POST error:", err);
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border border-indigo-100 rounded-lg bg-white shadow-sm">
      <div className={`px-4 ${compact ? "pt-3" : "pt-4"} pb-4`}>
        <h3 className="text-sm font-semibold text-gray-900">
          Private message to Shiva Kailash Shambho
        </h3>
        <p className="mt-1 text-xs text-gray-600">
          You can send <span className="font-medium">one</span> private message
          about this course. You’ll receive a reply directly to your email in{" "}
          <span className="font-medium">3–5 days</span>.
        </p>

        {initialLoading ? (
          <div className="mt-3 text-xs text-gray-500">Checking status…</div>
        ) : hasSent ? (
          <div className="mt-3 text-xs text-green-700 bg-green-50 border border-green-100 rounded-md px-3 py-2">
            You already sent your{" "}
            <span className="font-semibold">one private message</span> to Shiva
            for this course. You’ll get a response at <b>{userEmail}</b> in 3–5
            days.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Your email
              </label>
              <input
                type="email"
                value={userEmail}
                readOnly
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Your message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={1500}
                rows={compact ? 3 : 4}
                placeholder="Write your private message…"
                className="w-full rounded-md border px-3 py-2 text-sm border-gray-200 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200"
              />
              <div className="mt-1 text-[11px] text-gray-500">
                {message.length}/1500
              </div>
            </div>

            {error && <div className="text-xs text-red-600">{error}</div>}

            <button
              type="submit"
              disabled={!canSubmit}
              className={`inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition
                ${
                  canSubmit
                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                    : "bg-gray-200 text-gray-500 cursor-not-allowed"
                }`}
            >
              {sending ? "Sending…" : "Send private message"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------- Skeletons ---------- */
function CourseHeaderSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-4 w-28 bg-gray-200 rounded mb-3" />
      <div className="h-7 w-64 bg-gray-200 rounded mb-2" />
      <div className="h-3 w-40 bg-gray-200 rounded" />
    </div>
  );
}

function ModuleSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="border border-gray-200 rounded-lg bg-white p-4 shadow-sm"
        >
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-40 bg-gray-200 rounded" />
            <div className="space-y-2">
              <div className="h-3 w-full bg-gray-200 rounded" />
              <div className="h-3 w-4/5 bg-gray-200 rounded" />
              <div className="h-3 w-3/5 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PlayerSkeleton() {
  return (
    <div className="w-full">
      <div className="h-4 w-48 bg-gray-200 rounded mb-3 animate-pulse" />
      <div className="w-full aspect-video bg-gray-200 rounded-xl animate-pulse" />
    </div>
  );
}

/* ---------- Mobile Drawer ---------- */
function MobileDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/30 transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        } z-40`}
        onClick={onClose}
      />
      {/* Panel */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          open ? "translate-y-0" : "translate-y-full"
        } z-50`}
        style={{ maxHeight: "75vh", WebkitOverflowScrolling: "touch" }}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-gray-100">
          <span className="h-1.5 w-12 bg-gray-200 rounded-full mx-auto" />
          <button
            onClick={onClose}
            className="absolute right-4 top-3 text-sm text-gray-600 hover:text-gray-900"
          >
            Close
          </button>
        </div>
        <div className="overflow-y-auto pb-[env(safe-area-inset-bottom)]">
          {children}
        </div>
      </div>
    </>
  );
}

/* ---------- SSR guard ---------- */
export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const session = await getServerSession(ctx.req, ctx.res, authOptions);
  if (!session?.user?.email) {
    const callbackUrl = encodeURIComponent(ctx.resolvedUrl || "/userdashboard");
    return {
      redirect: {
        destination: `/signin-redirect?callbackUrl=${callbackUrl}`,
        permanent: false,
      },
    };
  }
  return { props: {} };
};
