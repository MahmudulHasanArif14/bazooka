"use client";

import { useCart } from "@/hooks/use-cart";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutSchema,
  CheckoutFormValues,
} from "../../../validations/checkout";
import { createOrder } from "@/actions/orders";
import { validateCoupon } from "@/actions/coupons";
import { trackEvent } from "@/lib/analytics/track";
import {
  SYLHET_WARD_AREAS,
  SYLHET_WARDS,
  computeDeliveryFee,
} from "@/lib/sylhet-wards";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  User,
  MapPin,
  CreditCard,
  Tag,
  X,
  Loader2,
  Shield,
  Truck,
  RotateCcw,
  ArrowRight,
  Check,
} from "lucide-react";
import { gsap } from "gsap";

export default function CheckoutClient({
  deliveryCharge,
  freeThreshold,
  sylhetFreeEnabled,
  userDefaults,
}: {
  deliveryCharge: number;
  freeThreshold: number;
  sylhetFreeEnabled: boolean;
  userDefaults: { fullName: string; email: string; phone: string } | null;
}) {
  const { items, cartTotal, clearCart } = useCart();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");
  const [validating, setValidating] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: "cash_on_delivery",
      fullName: userDefaults?.fullName || "",
      email: userDefaults?.email || "",
      phone: userDefaults?.phone || "",
      ward: "",
      mahalla: "",
    },
  });

  const city = watch("city") || "";
  const ward = watch("ward");
  const mahalla = watch("mahalla") || "";

  const isSylhet = city === "Sylhet";
  const areasForWard =
    typeof ward === "number" && ward > 0 ? (SYLHET_WARD_AREAS[ward] ?? []) : [];

  const discount = appliedCoupon?.discount || 0;
  const discountedSubtotal = Math.max(0, cartTotal - discount);
  const deliveryFee = computeDeliveryFee({
    city,
    ward,
    mahalla,
    subtotal: discountedSubtotal,
    baseDeliveryCharge: deliveryCharge,
    freeDeliveryThreshold: freeThreshold,
    sylhetFreeEnabled,
  });

  const total = discountedSubtotal + deliveryFee;

  const sylhetEligible =
    sylhetFreeEnabled && isSylhet && typeof ward === "number" && ward > 0 && !!mahalla;

  const amountUntilFreeDelivery = Math.max(0, freeThreshold - discountedSubtotal);

  useEffect(() => {
    if (items.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    if (formRef.current) {
      tl.fromTo(
        formRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6 },
      );
    }

    if (summaryRef.current) {
      tl.fromTo(
        summaryRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6 },
        "-=0.4",
      );
    }

    return () => {
      tl.kill();
    };
  }, [items.length]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidating(true);
    setCouponError("");

    const result = await validateCoupon(couponCode.trim(), cartTotal);

    if (result.valid && result.coupon) {
      setAppliedCoupon(result.coupon);
      setCouponError("");
      toast.success(`Coupon applied: ৳${result.coupon.discount} off`);
    } else {
      setCouponError(result.error || "Invalid coupon");
      setAppliedCoupon(null);
    }
    setValidating(false);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  useEffect(() => {
    if (items.length > 0) {
      trackEvent("checkout_started", {
        item_count: items.length,
        cart_total: cartTotal,
      });
    }
  }, []);

  const onSubmit = async (data: CheckoutFormValues) => {
    if (items.length === 0) return toast.error("Your cart is empty");
    setIsSubmitting(true);

    try {
      const result = await createOrder({
        customer: data,
        items: items.map((i) => ({
          variantId: i.variantId,
          quantity: i.quantity,
        })),
        couponCode: appliedCoupon?.code || null,
      });

      if (result.success) {
        trackEvent("order_created", {
          order_number: result.orderNumber,
          total,
          item_count: items.length,
          coupon: appliedCoupon?.code,
        });

        clearCart();
        toast.success("Order placed successfully!");
        router.push(`/checkout/success?order=${result.orderNumber}`);
      } else {
        toast.error(result.error || "Failed to place order");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: "var(--bg)", color: "var(--ink)" }}
      >
        <div className="text-center py-20">
          <h1 className="text-2xl font-bold mb-2 uppercase">Your bag is empty</h1>
          <p className="text-sm" style={{ color: "var(--ink2)" }}>
            Add bags before checking out.
          </p>
        </div>
      </div>
    );
  }

  const inputStyle = {
    background: "var(--bg)",
    border: "1px solid var(--line)",
    color: "var(--ink)",
    borderRadius: "12px",
    padding: "12px 16px",
    fontSize: "14px",
    width: "100%",
    outline: "none",
  };

  return (
    <div
      className="min-h-screen relative"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div
        className="relative mx-auto px-4 sm:px-6 lg:px-8 py-12"
        style={{ maxWidth: 1440 }}
      >
        {/* Header */}
        <div className="mb-10 md:mb-14">
          <span
            className="text-xs uppercase font-semibold tracking-widest block mb-2"
            style={{ color: "var(--ink2)" }}
          >
            Checkout
          </span>
          <h1
            className="uppercase"
            style={{
              fontWeight: 800,
              fontStretch: "125%",
              fontSize: "clamp(32px, 4.5vw, 56px)",
              letterSpacing: "-0.035em",
            }}
          >
            Finalize Your Order
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--ink2)" }}>
            Handmade in Dhaka. Dispatched safely to your doorstep.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          {/* CHECKOUT FORM */}
          <form
            id="checkout-form"
            ref={formRef}
            onSubmit={handleSubmit(onSubmit)}
            className="lg:col-span-3 space-y-6"
          >
            {/* CONTACT */}
            <div
              className="rounded-2xl p-6 md:p-8 space-y-5"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                    color: "var(--ink)",
                  }}
                >
                  <User className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold uppercase tracking-wider">
                  Contact Information
                </h2>
              </div>

              <div>
                <label
                  className="block text-xs uppercase font-semibold tracking-wider mb-2"
                  style={{ color: "var(--ink2)" }}
                >
                  Full Name
                </label>
                <input
                  {...register("fullName")}
                  placeholder="Your full name"
                  style={inputStyle}
                />
                {errors.fullName && (
                  <p className="text-xs mt-1" style={{ color: "var(--err)" }}>
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label
                    className="block text-xs uppercase font-semibold tracking-wider mb-2"
                    style={{ color: "var(--ink2)" }}
                  >
                    Email
                  </label>
                  <input
                    {...register("email")}
                    type="email"
                    placeholder="you@example.com"
                    style={inputStyle}
                  />
                  {errors.email && (
                    <p className="text-xs mt-1" style={{ color: "var(--err)" }}>
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    className="block text-xs uppercase font-semibold tracking-wider mb-2"
                    style={{ color: "var(--ink2)" }}
                  >
                    Phone
                  </label>
                  <input
                    {...register("phone")}
                    placeholder="01XXXXXXXXX"
                    style={inputStyle}
                  />
                  {errors.phone && (
                    <p className="text-xs mt-1" style={{ color: "var(--err)" }}>
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* DELIVERY ADDRESS */}
            <div
              className="rounded-2xl p-6 md:p-8 space-y-5"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                    color: "var(--ink)",
                  }}
                >
                  <MapPin className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold uppercase tracking-wider">
                  Delivery Address
                </h2>
              </div>

              <div>
                <label
                  className="block text-xs uppercase font-semibold tracking-wider mb-2"
                  style={{ color: "var(--ink2)" }}
                >
                  Street Address
                </label>
                <input
                  {...register("addressLine1")}
                  placeholder="House, road, apartment / area details"
                  style={inputStyle}
                />
                {errors.addressLine1 && (
                  <p className="text-xs mt-1" style={{ color: "var(--err)" }}>
                    {errors.addressLine1.message}
                  </p>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label
                    className="block text-xs uppercase font-semibold tracking-wider mb-2"
                    style={{ color: "var(--ink2)" }}
                  >
                    City / Division
                  </label>
                  <input
                    {...register("city")}
                    placeholder="e.g. Dhaka or Sylhet"
                    style={inputStyle}
                  />
                  {errors.city && (
                    <p className="text-xs mt-1" style={{ color: "var(--err)" }}>
                      {errors.city.message}
                    </p>
                  )}
                </div>

                {!isSylhet && (
                  <div>
                    <label
                      className="block text-xs uppercase font-semibold tracking-wider mb-2"
                      style={{ color: "var(--ink2)" }}
                    >
                      Area / Thana
                    </label>
                    <input
                      {...register("area")}
                      placeholder="e.g. Dhanmondi, Gulshan, Uttara"
                      style={inputStyle}
                    />
                    {errors.area && (
                      <p className="text-xs mt-1" style={{ color: "var(--err)" }}>
                        {errors.area.message}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {isSylhet && (
                <div
                  className="space-y-4 rounded-xl p-4"
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <p className="text-xs flex items-center gap-2 font-medium" style={{ color: "var(--green)" }}>
                    <Truck className="w-3.5 h-3.5" />
                    Select your Ward & Area to check free delivery eligibility
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label
                        className="block text-xs uppercase font-semibold tracking-wider mb-2"
                        style={{ color: "var(--ink2)" }}
                      >
                        Ward
                      </label>
                      <select
                        {...register("ward", { valueAsNumber: true })}
                        style={inputStyle}
                      >
                        <option value="">Select Ward</option>
                        {SYLHET_WARDS.map((w) => (
                          <option key={w} value={w}>
                            Ward {w}
                          </option>
                        ))}
                      </select>
                      {errors.ward && (
                        <p className="text-xs mt-1" style={{ color: "var(--err)" }}>
                          {errors.ward.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        className="block text-xs uppercase font-semibold tracking-wider mb-2"
                        style={{ color: "var(--ink2)" }}
                      >
                        Area
                      </label>
                      <select
                        {...register("mahalla")}
                        disabled={!ward}
                        style={inputStyle}
                      >
                        <option value="">
                          {ward ? "Select Area" : "Select Ward first"}
                        </option>
                        {areasForWard.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                      {errors.mahalla && (
                        <p className="text-xs mt-1" style={{ color: "var(--err)" }}>
                          {errors.mahalla.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label
                  className="block text-xs uppercase font-semibold tracking-wider mb-2"
                  style={{ color: "var(--ink2)" }}
                >
                  Delivery Notes (optional)
                </label>
                <textarea
                  {...register("deliveryNotes")}
                  rows={2}
                  placeholder="Special instructions for the courier"
                  style={{ ...inputStyle, resize: "none" }}
                />
              </div>
            </div>

            {/* PAYMENT METHOD */}
            <div
              className="rounded-2xl p-6 md:p-8 space-y-5"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                    color: "var(--ink)",
                  }}
                >
                  <CreditCard className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold uppercase tracking-wider">
                  Payment Method
                </h2>
              </div>

              <label
                className="flex items-start gap-4 p-4 rounded-xl cursor-pointer transition"
                style={{
                  background: "var(--bg)",
                  border: "1.5px solid var(--green)",
                }}
              >
                <input
                  type="radio"
                  {...register("paymentMethod")}
                  value="cash_on_delivery"
                  defaultChecked
                  className="mt-1 w-4 h-4"
                  style={{ accentColor: "var(--green)" }}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm" style={{ color: "var(--ink)" }}>
                      Cash on Delivery (COD)
                    </p>
                    <span
                      className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full"
                      style={{
                        background: "var(--green)",
                        color: "var(--onGreen)",
                      }}
                    >
                      Default
                    </span>
                  </div>
                  <p className="text-xs mt-1" style={{ color: "var(--ink2)" }}>
                    Pay in cash upon inspection when your courier arrives.
                  </p>
                </div>
              </label>
            </div>

            {/* Mobile Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="lg:hidden w-full py-4 rounded-full text-xs font-bold tracking-wider uppercase transition-transform active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
              style={{
                background: "var(--ink)",
                color: "var(--bg)",
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  PLACING ORDER...
                </>
              ) : (
                <>
                  PLACE ORDER — ৳{total?.toLocaleString()}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* ORDER SUMMARY */}
          <div ref={summaryRef} className="lg:col-span-2">
            <div
              className="lg:sticky lg:top-28 rounded-2xl p-6 space-y-6"
              style={{
                background: "var(--card)",
                border: "1px solid var(--line)",
              }}
            >
              <h2
                className="text-base font-bold uppercase tracking-wider"
                style={{ color: "var(--ink)" }}
              >
                Order Summary
              </h2>

              {/* Items */}
              <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.variantId} className="flex gap-3 items-center">
                    <div
                      className="relative w-14 h-16 rounded-xl overflow-hidden shrink-0"
                      style={{
                        background: "var(--bg)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      <Image
                        src={item.image || "/assets/heroLeft.webp"}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className="font-semibold text-sm truncate"
                        style={{ color: "var(--ink)" }}
                      >
                        {item.name}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--ink2)" }}>
                        Qty: {item.quantity}
                        {item.color && ` · ${item.color}`}
                        {item.size && ` · ${item.size}`}
                      </p>
                    </div>
                    <p
                      className="font-bold text-sm tabular-nums whitespace-nowrap"
                      style={{ color: "var(--ink)" }}
                    >
                      ৳{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div
                className="rounded-xl p-4"
                style={{
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-3.5 h-3.5" style={{ color: "var(--ink2)" }} />
                  <label
                    className="text-xs uppercase font-semibold tracking-wider"
                    style={{ color: "var(--ink2)" }}
                  >
                    Have a coupon?
                  </label>
                </div>

                {appliedCoupon ? (
                  <div
                    className="flex items-center justify-between rounded-lg px-3 py-2.5"
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    <div>
                      <p className="font-mono font-bold text-sm" style={{ color: "var(--green)" }}>
                        {appliedCoupon.code}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--ink2)" }}>
                        -৳{appliedCoupon.discount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="p-1.5 rounded-lg transition hover:bg-black/5 cursor-pointer"
                      aria-label="Remove coupon"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input
                        value={couponCode}
                        onChange={(e) =>
                          setCouponCode(e.target.value.toUpperCase())
                        }
                        placeholder="Enter coupon"
                        style={{ ...inputStyle, padding: "8px 12px" }}
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={validating || !couponCode.trim()}
                        className="px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition cursor-pointer"
                        style={{
                          background: "var(--ink)",
                          color: "var(--bg)",
                          border: "none",
                        }}
                      >
                        {validating ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "Apply"
                        )}
                      </button>
                    </div>
                    {couponError && (
                      <p className="text-xs mt-2" style={{ color: "var(--err)" }}>
                        {couponError}
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Totals */}
              <div
                className="pt-4 space-y-3"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--ink2)" }}>Subtotal</span>
                  <span className="tabular-nums font-semibold" style={{ color: "var(--ink)" }}>
                    ৳{cartTotal?.toLocaleString()}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span style={{ color: "var(--green)" }}>
                      Discount ({appliedCoupon?.code})
                    </span>
                    <span className="tabular-nums font-semibold" style={{ color: "var(--green)" }}>
                      -৳{discount?.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--ink2)" }}>Delivery</span>
                  {deliveryFee === 0 ? (
                    <span className="font-bold" style={{ color: "var(--green)" }}>FREE</span>
                  ) : (
                    <span className="tabular-nums font-semibold" style={{ color: "var(--ink)" }}>
                      ৳{deliveryFee}
                    </span>
                  )}
                </div>

                <div
                  className="flex justify-between items-baseline pt-4"
                  style={{ borderTop: "1px solid var(--line)" }}
                >
                  <span className="font-bold" style={{ color: "var(--ink)" }}>Total</span>
                  <span
                    className="font-extrabold text-2xl tabular-nums"
                    style={{ color: "var(--ink)" }}
                  >
                    ৳{total?.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Desktop Submit */}
              <button
                type="submit"
                form="checkout-form"
                onClick={(e) => {
                  e.preventDefault();
                  formRef.current?.requestSubmit();
                }}
                disabled={isSubmitting}
                className="hidden lg:flex w-full py-4 rounded-full text-xs font-bold tracking-wider uppercase transition-transform active:scale-[0.98] items-center justify-center gap-2 cursor-pointer"
                style={{
                  background: "var(--ink)",
                  color: "var(--bg)",
                  border: "none",
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    PLACING ORDER...
                  </>
                ) : (
                  <>
                    PLACE ORDER — ৳{total?.toLocaleString()}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              {/* Trust badges */}
              <div
                className="pt-4 space-y-2.5"
                style={{ borderTop: "1px solid var(--line)" }}
              >
                <TrustRow icon={Shield} text="Cash on delivery & verified checkout" />
                <TrustRow icon={RotateCcw} text="7-day easy exchange guarantee" />
                <TrustRow icon={Truck} text="Handmade in Dhaka workshop" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrustRow({ icon: Icon, text }: { icon: any; text: string }) {
  return (
    <div className="flex items-center gap-2 text-xs" style={{ color: "var(--ink2)" }}>
      <Icon className="w-3.5 h-3.5" style={{ color: "var(--green)" }} />
      <span>{text}</span>
    </div>
  );
}
