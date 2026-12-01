import { Suspense } from "react";
import TrackOrderClient from "./track-order-client";

export const metadata = {
  title: "Track Your Order | Bazooka Bagz",
  description: "Track your Bazooka Bagz order status in real-time.",
};

export default function TrackOrderPage() {
  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <Suspense
        fallback={
          <div
            className="min-h-[50vh] flex items-center justify-center"
            style={{ color: "var(--ink)" }}
          >
            <div
              className="w-8 h-8 border-2 rounded-full animate-spin"
              style={{
                borderColor: "var(--line)",
                borderTopColor: "var(--ink)",
              }}
            />
          </div>
        }
      >
        <TrackOrderClient />
      </Suspense>
    </div>
  );
}
