import type { Metadata } from "next";
import { Suspense } from "react";
import { Today } from "@/modules/heute/today";

export const metadata: Metadata = { title: "Heute" };

export default function Page() {
  return (
    <Suspense>
      <Today />
    </Suspense>
  );
}
