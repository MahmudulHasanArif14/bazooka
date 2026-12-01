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
  Home,
  LogOut,
  Phone,
  Mail,
  Star,
} from "lucide-react";
import AvatarUploader from "@/components/account/avatar-uploader";
import CancelOrderButton from "@/components/account/cancel-order-button";
import CartStat from "@/components/account/cart-stat";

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
    pending:   { bg: "rgba(242, 194, 50, 0.15)", color: "#7A5C00" },
    confirmed: { bg: "rgba(14, 90, 59, 0.12)",   color: "#0E5A3B" },
    processing:{ bg: "rgba(100, 60, 160, 0.12)", color: "#5B2C8A" },
    packed:    { bg: "rgba(50, 100, 200, 0.12)", color: "#1A4A99" },
    dispatched:{ bg: "rgba(200, 100, 20, 0.12)", color: "#8B4A00" },
    delivered: { bg: "rgba(14, 90, 59, 0.18)",   color: "#0E5A3B" },
    cancelled: { bg: "rgba(178, 58, 42, 0.12)",  color: "#B23A2A" },
    returned:  { bg: "rgba(13, 43, 32, 0.08)",   color: "#56625B" },
  };

  const { data: addressRows } = await supabase
    .from("order_addresses")
    .select(
      `
      address_line1,
      city,
      postal_code,
      orders!inner (user_id)
    `,
    )
    .eq("orders.user_id", user.id);

  const uniqueAddresses = new Set(
    (addressRows || []).map((a) =>
      `${a.address_line1}|${a.city}|${a.postal_code || ""}`.toLowerCase(),
    ),
  );
  const addressCount = uniqueAddresses.size;

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6 sm:space-y-8">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm animate-fade-in">
          <Link
            href="/"
            className="flex items-center gap-1.5 transition-colors duration-200 group"
            style={{ color: "var(--ink2)" }}
          >
            <Home className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
            <span>Home</span>
          </Link>
          <span style={{ color: "var(--line)" }}>/</span>
          <span className="font-medium" style={{ color: "var(--ink)" }}>
            Account
          </span>
        </nav>

        {/* Admin Banner */}
        {isAdmin && (
          <div
            className="p-4 sm:p-5 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 animate-slide-down"
            style={{
              background: "var(--ink)",
              color: "var(--onGreen)",
              boxShadow: "var(--shadow)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="p-2 rounded-lg"
                style={{ background: "rgba(255,255,255,0.12)" }}
              >
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="font-semibold text-sm">
                  You&apos;re signed in as Admin
                </p>
                <p className="text-xs mt-0.5" style={{ opacity: 0.6 }}>
                  Manage products, orders, and settings
                </p>
              </div>
            </div>
            <Link
              href="/admin"
              className="px-4 py-2 rounded-lg text-xs tracking-wider font-medium transition-all duration-200 flex items-center gap-1.5 hover:gap-2.5 w-full sm:w-auto justify-center"
              style={{
                background: "var(--mustard)",
                color: "var(--ink)",
              }}
            >
              ADMIN PANEL
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}

        {/* Profile Header */}
        <div
          className="p-5 sm:p-6 rounded-xl animate-slide-up transition-shadow duration-300"
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            boxShadow: "var(--shadow)",
          }}
        >
          <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-6">
            <div className="animate-scale-in">
              <AvatarUploader
                currentUrl={profile?.avatar_url || null}
                userName={displayName}
              />
            </div>

            <div className="flex-1 min-w-0 w-full">
              <h1
                className="text-xl sm:text-2xl font-bold truncate"
                style={{ color: "var(--ink)" }}
              >
                {displayName}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Mail className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--ink2)" }} />
                <p className="text-sm truncate" style={{ color: "var(--ink2)" }}>
                  {user.email}
                </p>
              </div>
              {profile?.phone && (
                <div className="flex items-center gap-2 mt-1.5">
                  <Phone className="w-3.5 h-3.5" style={{ color: "var(--ink2)" }} />
                  <p className="text-sm" style={{ color: "var(--ink2)" }}>
                    {profile.phone}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2 mt-4">
                <Link
                  href="/account/profile"
                  className="text-xs px-3 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 group"
                  style={{
                    border: "1px solid var(--line)",
                    color: "var(--ink)",
                    background: "transparent",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <UserIcon className="w-3 h-3 group-hover:scale-110 transition-transform duration-200" />
                  Edit profile
                </Link>

                <Link
                  href="/account/orders"
                  className="text-xs px-3 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 group"
                  style={{
                    border: "1px solid var(--line)",
                    color: "var(--ink)",
                    background: "transparent",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <Package className="w-3 h-3 group-hover:scale-110 transition-transform duration-200" />
                  All orders
                </Link>
              </div>
            </div>

            <form action={logout} className="w-full sm:w-auto">
              <button
                className="text-xs px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap w-full sm:w-auto flex items-center justify-center gap-1.5 group"
                style={{
                  border: "1px solid var(--line)",
                  color: "var(--ink2)",
                  background: "transparent",
                }}
              >
                <LogOut className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
                Sign out
              </button>
            </form>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {/* Orders */}
          <Link
            href="/account/orders"
            className="p-4 rounded-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up group"
            style={{
              background: "var(--card)",
              border: "1px solid var(--line)",
              animationDelay: "0ms",
            }}
          >
            <div
              className="p-2 rounded-lg w-fit transition-colors duration-200"
              style={{ background: "var(--bg2)" }}
            >
              <Package className="w-5 h-5" style={{ color: "var(--ink2)" }} />
            </div>
            <p className="text-2xl font-bold mt-3" style={{ color: "var(--ink)" }}>
              {totalOrders || 0}
            </p>
            <p
              className="text-[10px] sm:text-xs uppercase tracking-wider mt-1"
              style={{ color: "var(--ink2)" }}
            >
              Orders
            </p>
          </Link>

          {/* Wishlist — fixed: was using text-white which was invisible */}
          <Link
            href="/wishlist"
            className="p-4 rounded-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up group"
            style={{
              background: "var(--card)",
              border: "1px solid var(--line)",
              animationDelay: "50ms",
            }}
          >
            <div
              className="p-2 rounded-lg w-fit transition-colors duration-200"
              style={{ background: "var(--bg2)" }}
            >
              <Heart className="w-5 h-5 group-hover:text-red-400 transition-colors duration-200" style={{ color: "var(--ink2)" }} />
            </div>
            <p className="text-2xl font-bold mt-3" style={{ color: "var(--ink)" }}>
              {wishlistCount || 0}
            </p>
            <p
              className="text-[10px] sm:text-xs uppercase tracking-wider mt-1"
              style={{ color: "var(--ink2)" }}
            >
              Wishlist
            </p>
          </Link>

          {/* Cart */}
          <div className="animate-slide-up" style={{ animationDelay: "100ms" }}>
            <CartStat />
          </div>

          {/* Addresses */}
          <Link
            href="/account/addresses"
            className="p-4 rounded-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up group"
            style={{
              background: "var(--card)",
              border: "1px solid var(--line)",
              animationDelay: "150ms",
            }}
          >
            <div
              className="p-2 rounded-lg w-fit transition-colors duration-200"
              style={{ background: "var(--bg2)" }}
            >
              <MapPin className="w-5 h-5" style={{ color: "var(--ink2)" }} />
            </div>
            <p className="text-2xl font-bold mt-3" style={{ color: "var(--ink)" }}>
              {addressCount}
            </p>
            <p
              className="text-[10px] sm:text-xs uppercase tracking-wider mt-1"
              style={{ color: "var(--ink2)" }}
            >
              Addresses
            </p>
          </Link>

          {/* Reviews */}
          <Link
            href="/account/reviews"
            className="p-4 rounded-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up group col-span-2 sm:col-span-1"
            style={{
              background: "var(--card)",
              border: "1px solid var(--line)",
              animationDelay: "200ms",
            }}
          >
            <div
              className="p-2 rounded-lg w-fit transition-colors duration-200"
              style={{ background: "var(--bg2)" }}
            >
              <Star className="w-5 h-5 group-hover:text-yellow-500 transition-colors duration-200" style={{ color: "var(--ink2)" }} />
            </div>
            <p className="text-2xl font-bold mt-3" style={{ color: "var(--ink)" }}>
              {reviewsCount || 0}
            </p>
            <p
              className="text-[10px] sm:text-xs uppercase tracking-wider mt-1"
              style={{ color: "var(--ink2)" }}
            >
              Reviews
            </p>
          </Link>
        </div>

        {/* Recent Orders */}
        <div
          className="p-5 sm:p-6 rounded-xl animate-slide-up transition-shadow duration-300"
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            boxShadow: "var(--shadow)",
            animationDelay: "250ms",
          }}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-lg" style={{ color: "var(--ink)" }}>
              Recent Orders
            </h2>
            <Link
              href="/account/orders"
              className="text-xs flex items-center gap-1 group transition-colors duration-200"
              style={{ color: "var(--ink2)" }}
            >
              View all{" "}
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
            </Link>
          </div>

          {orders?.length ? (
            <div className="space-y-1">
              {orders.map((order, index) => {
                const canCancel = ["pending", "confirmed"].includes(order.status);
                const sc = statusColors[order.status] || statusColors.returned;
                return (
                  <div
                    key={order.id}
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-3 px-2 sm:px-3 last:border-0 rounded-lg transition-colors duration-200 animate-fade-in gap-2 sm:gap-0"
                    style={{
                      borderBottom: "1px solid var(--line)",
                      animationDelay: `${index * 50}ms`,
                    }}
                  >
                    <div className="min-w-0 w-full sm:w-auto">
                      <Link
                        href={`/account/orders/${order.order_number}`}
                        className="font-medium text-sm hover:underline"
                        style={{ color: "var(--ink)" }}
                      >
                        {order.order_number}
                      </Link>
                      <p className="text-xs mt-0.5" style={{ color: "var(--ink2)" }}>
                        {new Date(order.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="text-right">
                        <p className="font-medium text-sm" style={{ color: "var(--ink)" }}>
                          Tk{order.total}
                        </p>
                        <span
                          className="text-[10px] uppercase px-2 py-0.5 rounded font-medium inline-block mt-0.5"
                          style={{ background: sc.bg, color: sc.color }}
                        >
                          {order.status}
                        </span>
                      </div>

                      {canCancel && (
                        <CancelOrderButton
                          orderId={order.id}
                          orderNumber={order.order_number}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 animate-fade-in">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: "var(--bg2)" }}
              >
                <Package className="w-8 h-8" style={{ color: "var(--ink2)", opacity: 0.5 }} />
              </div>
              <p className="text-sm" style={{ color: "var(--ink2)" }}>
                No orders yet.
              </p>
              <Link
                href="/products"
                className="text-xs underline mt-2 inline-flex items-center gap-1 justify-center mx-auto hover:no-underline transition-all duration-200"
                style={{ color: "var(--ink)" }}
              >
                <ShoppingBag className="w-3 h-3" />
                Start shopping
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.4s ease-out both; }
        .animate-slide-up { animation: slide-up 0.5s ease-out both; }
        .animate-slide-down { animation: slide-down 0.4s ease-out both; }
        .animate-scale-in { animation: scale-in 0.4s ease-out both; }
      `}</style>
    </div>
  );
}
