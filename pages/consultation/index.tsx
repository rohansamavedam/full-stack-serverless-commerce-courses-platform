import Cal, { getCalApi } from "@calcom/embed-react";
import { useEffect } from "react";

export default function Consultation() {
  useEffect(() => {
    const initializeCal = async () => {
      const cal = await getCalApi({ namespace: "30min" });
      cal("ui", { hideEventTypeDetails: false, layout: "month_view" });
    };

    initializeCal();
  }, []);

  return (
    <div style={{ paddingTop: "60px" }}>
      <Cal
        namespace="30min"
        calLink="rohan-samavedam-fsxvsg/30min"
        style={{ width: "100%", height: "100%", overflow: "scroll" }}
        config={{ layout: "month_view" }}
      />
    </div>
  );
}
