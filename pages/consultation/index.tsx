import Footer from "@/components/footer";
import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect } from "react";
import KailashLayout from "@/components/kailashlayout";

export default function MyApp() {
  useEffect(() => {
    (async function () {
      const cal = await getCalApi({ namespace: "spiritual-consultation" });
      cal("ui", {
        hideEventTypeDetails: false,
        layout: "month_view",
      });
    })();
  }, []);

  return (
    <KailashLayout isOpacityEnabled={true} >
      <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 85.02px)' }} >
        {/* Main Content */}
        <main className="flex-grow">
          <div style={{ paddingTop: "60px" }}>
            <Cal
              namespace="spiritual-consultation"
              calLink="shiva-kailash-shambho/spiritual-consultation"
              style={{ width: "100%", height: "100%", overflow: "scroll" }}
              config={{ layout: "month_view" }}
            />
          </div>
        </main>
        
        {/* Footer */}
        <Footer />
      </div>
    </KailashLayout>
  );
}
