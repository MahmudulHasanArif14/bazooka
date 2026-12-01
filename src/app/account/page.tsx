import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logout } from "@/actions/auth";
import {
  Package,
  User as UserIcon,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Heart,
  MapPin,
  LogOut,
  Phone,
  Mail,
  Star,
} from "lucide-react";
import AvatarUploader from "@/components/account/avatar-uploader";
import CancelOrderButton from "@/components/account/cancel-order-button";
import CartStat from "@/components/account/cart-stat";
import FadeIn from "@/components/animation/fade-in";
import StaggerChildren from "@/components/animation/stagger-children";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: userWishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  const { count: wishlistCount } = userWishlist
    ? await supabase
        .from("wishlist_items")
        .select("*", { count: "exact", head: true })
        .eq("wishlist_id", userWishlist.id)
    : { count: 0 };

  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_number, total, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const { count: totalOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  const { count: reviewsCount } = await supabase
    .from("reviews")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  const isAdmin = profile?.role === "admin";

  const displayName =
    profile?.full_name || user.email?.split("@")[0] || "Guest";

  const statusColors: Record<string, { bg: string; color: string }> = {
    pending:    { bg: "rgba(242, 194, 50, 0.15)", color: "#7A5C00" },
    confirmed:  { bg: "rgba(14, 90, 59, 0.12)",   color: "#0E5A3B" },
    processing: { bg: "rgba(100, 60, 160, 0.12)", color: "#5B2C8A" },
    packed:     { bg: "rgba(50, 100, 200, 0.12)", color: "#1A4A99" },
    dispatched: { bg: "rgba(200, 100, 20, 0.12)", color: "#8B4A00" },
    delivered:  { bg: "rgba(14, 90, 59, 0.18)",   color: "#0E5A3B" },
    cancelled:  { bg: "rgba(178, 58, 42, 0.12)",  color: "#B23A2A" },
    returned:   { bg: "rgba(13, 43, 32, 0.08)",   color: "#56625B" },
  };

  const { data: addressRows } = await supabase
    .from("order_addresses")
    .select(`address_line1, city, postal_code, orders!inner (user_id)`)
    .eq("orders.user_id", user.id);

  const uniqueAddresses = new Set(
    (addressRows || []).map((a) =>
      `${a.address_line1}|${a.city}|${a.postal_code || ""}`.toLowerCase()
    )
  );
  const addressCount = uniqueAddresses.size;

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "clamp(40px, 6vw, 80px) clamp(16px, 4vw, 48px)",
        }}
      >
        {/* ── Page heading ─────────────────────────────────────────── */}
        <FadeIn y={24}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <p
                className="uppercase mb-1"
                style={{
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: "0.18em",
                  color: "var(--brown)",
                }}
              >
                My Account
              </p>
              <h1
                className="uppercase leading-none"
                style={{
                  fontWeight: 800,
                  fontStretch: "125%",
                  fontSize: "clamp(36px, 5vw, 64px)",
                  letterSpacing: "-0.035em",
                  lineHeight: 1,
                  color: "var(--ink)",
                }}
              >
                {displayName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                {user.email && (
                  <span className="flex items-center gap-1.5 text-sm" style={{ color: "var(--ink2)" }}>
                    <Mail className="w-3.5 h-3.5" />
                    {user.email}
                  </span>
                )}
                {profile?.phone && (
                  <span className="flex items-center gap-1.5 text-sm" style={{ color: "var(--ink2)" }}>
                    <Phone className="w-3.5 h-3.5" />
                    {profile.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Avatar + actions */}
            <div className="flex items-center gap-4">
              <AvatarUploader currentUrl={profile?.avatar_url || null} userName={displayName} />
              <div className="flex flex-col gap-2">
                <Link
                  href="/account/profile"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-full transition-all duration-200"
                  style={{
                    background: "var(--ink)",
                    color: "var(--bg)",
                  }}
                >
                  <UserIcon className="w-3 h-3" />
                  Edit Profile
                </Link>
                <form action={logout}>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 text-xs font-medium px-4 py-2 rounded-full transition-all duration-200"
                    style={{
                      border: "1px solid var(--line)",
                      color: "var(--ink2)",
                      background: "transparent",
                    }}
                  >
                    <LogOut className="w-3 h-3" />
                    Sign out
                  </button>
                </form>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* ── Admin banner (brown/mustard like promo section) ───────── */}
        {isAdmin && (
          <FadeIn y={20} delay={0.05}>
            <div
              className="mb-10 overflow-hidden"
              style={{
                borderRadius: 24,
                background: "var(--brown)",
                color: "#F6EFE6",
              }}
            >
              <div
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                style={{ padding: "clamp(20px, 3vw, 32px) clamp(20px, 4vw, 40px)" }}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ background: "rgba(242,194,50,0.25)" }}
                  >
                    <ShieldCheck className="w-5 h-5" style={{ color: "var(--mustard)" }} />
                  </div>
                  <div>
                    <p
                      className="font-bold uppercase"
                      style={{
                        fontWeight: 800,
                        fontStretch: "118%",
                        fontSize: "clamp(16px, 2vw, 22px)",
                        letterSpacing: "-0.02em",
                        color: "var(--mustard)",
                      }}
                    >
                      Admin Access
                    </p>
                    <p className="text-sm mt-0.5" style={{ color: "#F4EFE6", opacity: 0.75 }}>
                      Manage products, orders & settings
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2.5 font-bold uppercase tracking-wider text-xs transition-transform duration-150 active:scale-[0.97] shrink-0"
                  style={{
                    height: 44,
                    padding: "0 22px",
                    borderRadius: 999,
                    background: "var(--mustard)",
                    color: "#2A1A10",
                  }}
                >
                  Admin Panel
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </FadeIn>
        )}

        {/* ── Quick stats ───────────────────────────────────────────── */}
        <StaggerChildren
          stagger={0.06}
          y={20}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-10"
          selector=":scope > a, :scope > div"
        >
          <Link
            href="/account/orders"
            className="group p-5 transition-all duration-300 hover:-translate-y-1"
            style={{
              borderRadius: 20,
              background: "var(--card)",
              border: "1px solid var(--line)",
            }}
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110" style={{ background: "var(--bg2)" }}>
              <Package className="w-4 h-4" style={{ color: "var(--ink2)" }} />
            </div>
            <p className="text-2xl font-bold tabular-nums" style={{ color: "var(--ink)" }}>{totalOrders || 0}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] mt-1" style={{ color: "var(--ink2)" }}>Orders</p>
          </Link>

          <Link
            href="/wishlist"
            className="group p-5 transition-all duration-300 hover:-translate-y-1"
            style={{
              borderRadius: 20,
              background: "var(--card)",
              border: "1px solid var(--line)",
            }}
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110" style={{ background: "var(--bg2)" }}>
              <Heart className="w-4 h-4" style={{ color: "var(--ink2)" }} />
            </div>
            <p className="text-2xl font-bold tabular-nums" style={{ color: "var(--ink)" }}>{wishlistCount || 0}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] mt-1" style={{ color: "var(--ink2)" }}>Wishlist</p>
          </Link>

          <CartStat />

          <Link
            href="/account/addresses"
            className="group p-5 transition-all duration-300 hover:-translate-y-1"
            style={{
              borderRadius: 20,
              background: "var(--card)",
              border: "1px solid var(--line)",
            }}
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110" style={{ background: "var(--bg2)" }}>
              <MapPin className="w-4 h-4" style={{ color: "var(--ink2)" }} />
            </div>
            <p className="text-2xl font-bold tabular-nums" style={{ color: "var(--ink)" }}>{addressCount}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] mt-1" style={{ color: "var(--ink2)" }}>Addresses</p>
          </Link>

          <Link
            href="/account/reviews"
            className="group p-5 transition-all duration-300 hover:-translate-y-1 col-span-2 sm:col-span-1"
            style={{
              borderRadius: 20,
              background: "var(--card)",
              border: "1px solid var(--line)",
            }}
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110" style={{ background: "var(--bg2)" }}>
              <Star className="w-4 h-4" style={{ color: "var(--ink2)" }} />
            </div>
            <p className="text-2xl font-bold tabular-nums" style={{ color: "var(--ink)" }}>{reviewsCount || 0}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] mt-1" style={{ color: "var(--ink2)" }}>Reviews</p>
          </Link>
        </StaggerChildren>

        {/* ── Recent Orders ─────────────────────────────────────────── */}
        <FadeIn y={20} delay={0.15}>
          <div
            style={{
              borderRadius: 24,
              background: "var(--card)",
              border: "1px solid var(--line)",
              overflow: "hidden",
            }}
          >
            {/* Section header */}
            <div
              className="flex items-center justify-between"
              style={{ padding: "clamp(20px, 3vw, 32px) clamp(20px, 4vw, 40px)", borderBottom: "1px solid var(--line)" }}
            >
              <h2
                className="uppercase"
                style={{
                  fontWeight: 800,
                  fontStretch: "118%",
                  fontSize: "clamp(18px, 2vw, 24px)",
                  letterSpacing: "-0.025em",
                  color: "var(--ink)",
                }}
              >
                Recent Orders
              </h2>
              <Link
                href="/account/orders"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider group"
                style={{ color: "var(--ink2)" }}
              >
                View all
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
            </div>

            {/* Orders list */}
            {orders?.length ? (
              <div style={{ padding: "0 clamp(12px, 3vw, 24px)" }}>
                {orders.map((order) => {
                  const canCancel = ["pending", "confirmed"].includes(order.status);
                  const sc = statusColors[order.status] || statusColors.returned;
                  return (
                    <div
                      key={order.id}
                      className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0 py-4"
                      style={{ borderBottom: "1px solid var(--line)" }}
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/account/orders/${order.order_number}`}
                          className="font-mono font-semibold text-sm hover:underline underline-offset-4"
                          style={{ color: "var(--ink)" }}
                        >
                          {order.order_number}
                        </Link>
                        <p className="text-xs mt-0.5" style={{ color: "var(--ink2)" }}>
                          {new Date(order.created_at).toLocaleDateString("en-US", {
                            year: "numeric", month: "short", day: "numeric",
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 sm:gap-5">
                        <p className="font-semibold text-sm tabular-nums" style={{ color: "var(--ink)" }}>
                          Tk{order.total}
                        </p>
                        <span
                          className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-semibold"
                          style={{ background: sc.bg, color: sc.color }}
                        >
                          {order.status}
                        </span>
                        {canCancel && (
                          <CancelOrderButton orderId={order.id} orderNumber={order.order_number} />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className="flex flex-col items-center text-center"
                style={{ padding: "clamp(40px, 6vw, 72px) 24px" }}
              >
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
                  style={{ background: "var(--bg2)" }}
                >
                  <Package className="w-7 h-7" style={{ color: "var(--ink2)", opacity: 0.5 }} />
                </div>
                <p className="font-semibold mb-1" style={{ color: "var(--ink)" }}>No orders yet</p>
                <p className="text-sm mb-6" style={{ color: "var(--ink2)" }}>
                  Your orders will appear here once you shop.
                </p>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 font-semibold text-xs uppercase tracking-wider transition-transform duration-150 active:scale-[0.97]"
                  style={{
                    height: 44,
                    padding: "0 22px",
                    borderRadius: 999,
                    background: "var(--ink)",
                    color: "var(--bg)",
                  }}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Start Shopping
                </Link>
              </div>
            )}
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
