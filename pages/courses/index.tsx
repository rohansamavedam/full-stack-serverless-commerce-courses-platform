// pages/courses/index.tsx
import Link from "next/link";
import { useState, useEffect } from "react";
import LoadingSpinner from "@/components/loadingspinner";
import Footer from "@/components/footer";
import KailashLayout from "@/components/kailashlayout";
import { useBanner } from "@/context/bannerContext";
import { useShop } from "@/context/shopContext";

type Course = {
  id: string;
  slug?: string;
  title: string;
  price: number;
  productImage?: string;
  coverImage?: string;
  images?: string[];
};

export default function Courses() {
  const { courses } = useShop(); // ← comes from your ShopProvider
  const [isLoading, setIsLoading] = useState(true);
  const [sortedCourses, setSortedCourses] = useState<Course[]>([]);
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  useEffect(() => {
    if (courses && courses.length) {
      // Copy then sort by price (desc); tweak if you want asc
      const all = [...courses] as Course[];
      const sorted = all.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
      setSortedCourses(sorted);
      setIsLoading(false);
    } else {
      setSortedCourses([]);
      setIsLoading(false);
    }
  }, [courses]);

  const imgFor = (c: Course) =>
    c.productImage || "/placeholder.png";

  const hrefFor = (c: Course) =>
    c.slug ? `/courses/${c.slug}` : `/courses/${encodeURIComponent(c.title.toLowerCase().replace(/\s+/g, "-"))}`;

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        {/* Main Content */}
        <div className="flex-grow px-20 py-10">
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
                  <div className="relative p-4 cursor-pointer">
                    <img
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
        </div>
        <Footer />
      </div>
    </KailashLayout>
  );
}
