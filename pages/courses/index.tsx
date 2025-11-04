// pages/courses/index.tsx
// import Link from "next/link";
// import { useState, useEffect, useRef } from "react";
// import LoadingSpinner from "@/components/loadingspinner";
import Footer from "@/components/footer";
import KailashLayout from "@/components/kailashlayout";
import { useBanner } from "@/context/bannerContext";
// import { useShop } from "@/context/shopContext";

// type Course = {
//   id: string;
//   slug?: string;
//   title: string;
//   price: number;
//   productImage?: string;
//   coverImage?: string;
//   images?: string[];
// };

export default function Courses() {
  // const { courses } = useShop(); // ← comes from your ShopProvider
  // const [isLoading, setIsLoading] = useState(true);
  // const [sortedCourses, setSortedCourses] = useState<Course[]>([]);
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  // // keep a ref to the timer so we can clear it
  // const emptyGraceTimer = useRef<NodeJS.Timeout | null>(null);

  // useEffect(() => {
  //   // still fetching: keep spinner on
  //   if (courses === undefined) {
  //     setIsLoading(true);
  //     return;
  //   }

  //   // if we got courses with items → show immediately
  //   if (Array.isArray(courses) && courses.length > 0) {
  //     if (emptyGraceTimer.current) {
  //       clearTimeout(emptyGraceTimer.current);
  //       emptyGraceTimer.current = null;
  //     }
  //     const all = [...courses] as Course[];
  //     const sorted = all.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  //     setSortedCourses(sorted);
  //     setIsLoading(false);
  //     return;
  //   }

  //   // courses is an empty array: give the provider a short grace period
  //   // to populate before showing "No courses available."
  //   if (Array.isArray(courses) && courses.length === 0) {
  //     // if a timer is already running, don't start another
  //     if (!emptyGraceTimer.current) {
  //       emptyGraceTimer.current = setTimeout(() => {
  //         // after grace period, commit to empty state
  //         setSortedCourses([]);
  //         setIsLoading(false);
  //         emptyGraceTimer.current = null;
  //       }, 800); // ~0.8s feels snappy without flashing empty state
  //     }
  //   }

  //   // cleanup on unmount or when courses changes
  //   return () => {
  //     if (emptyGraceTimer.current) {
  //       clearTimeout(emptyGraceTimer.current);
  //       emptyGraceTimer.current = null;
  //     }
  //   };
  // }, [courses]);

  // const imgFor = (c: Course) => c.productImage || "/placeholder.png";

  // const hrefFor = (c: Course) =>
  //   c.slug ? `/courses/${c.slug}` : `/courses/${encodeURIComponent(c.title.toLowerCase().replace(/\s+/g, "-"))}`;

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>


        <div className="flex-grow px-20 py-10">
          <div className="flex items-center justify-center h-64">
            <p className="text-lg text-gray-500">Coming soon.....</p>
          </div>
        </div>

        {/* <div className="flex-grow px-20 py-10">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : sortedCourses.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-lg text-gray-500">No courses available.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedCourses.map((course) => (
                <Link href={hrefFor(course)} key={course.id}>
                  <div className="relative p-4 cursor-pointer"> */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {/* <img
                      src={imgFor(course)}
                      alt={course.title}
                      className="h-50 w-50 object-cover mb-6"
                    />
                    <h2 className="text-lg font-bold">{course.title}</h2>
                    <p className="text-lg">${(course.price ?? 0).toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div> */}
        <Footer />
      </div>
    </KailashLayout>
  );
}
