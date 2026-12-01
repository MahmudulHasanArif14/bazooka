"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  CheckCircle,
  XCircle,
  Trash2,
  ExternalLink,
  MessageSquare,
  CornerDownRight,
  ShieldCheck,
  Eye,
  EyeOff,
  Send,
  Clock,
  Loader2,
} from "lucide-react";
import {
  approveReview,
  unapproveReview,
  deleteReview,
} from "@/actions/reviews";
import {
  createReply,
  deleteReply,
  toggleReplyVisibility,
} from "@/actions/review-replies";
import { toast } from "sonner";

type Reply = {
  id: string;
  reply: string;
  is_admin_reply: boolean;
  is_visible: boolean;
  created_at: string;
};

type Review = {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  is_approved: boolean;
  is_verified_purchase: boolean;
  created_at: string;
  products: { id: string; name: string; slug: string } | null;
  profiles: {
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
  } | null;
  review_replies: Reply[];
};

export default function ReviewModerationTable({ reviews }: { reviews: Review[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);

  const handleApprove = (id: string) => {
    startTransition(async () => {
      const result = await approveReview(id);
      if (result.success) { toast.success("Review approved"); router.refresh(); }
      else toast.error(result.error || "Failed");
    });
  };

  const handleUnapprove = (id: string) => {
    startTransition(async () => {
      const result = await unapproveReview(id);
      if (result.success) { toast.success("Review hidden"); router.refresh(); }
      else toast.error(result.error || "Failed");
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Permanently delete this review?")) return;
    startTransition(async () => {
      const result = await deleteReview(id);
      if (result.success) { toast.success("Review deleted"); router.refresh(); }
      else toast.error(result.error || "Failed");
    });
  };

  const handleSubmitReply = async (reviewId: string) => {
    if (!replyText.trim()) return toast.error("Reply is empty");
    setSubmittingReply(true);
    const formData = new FormData();
    formData.append("review_id", reviewId);
    formData.append("reply", replyText);
    const result = await createReply(formData);
    setSubmittingReply(false);
    if (result.success) {
      toast.success("Reply posted");
      setReplyingTo(null);
      setReplyText("");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to post reply");
    }
  };

  const handleToggleReplyVisibility = (replyId: string, current: boolean) => {
    startTransition(async () => {
      const result = await toggleReplyVisibility(replyId, !current);
      if (result.success) { toast.success(current ? "Reply hidden" : "Reply visible"); router.refresh(); }
      else toast.error(result.error || "Failed");
    });
  };

  const handleDeleteReply = (replyId: string) => {
    if (!confirm("Delete this reply?")) return;
    startTransition(async () => {
      const result = await deleteReply(replyId);
      if (result.success) { toast.success("Reply deleted"); router.refresh(); }
      else toast.error(result.error || "Failed");
    });
  };

  if (reviews.length === 0) {
    return (
      <div style={{ padding: "48px 24px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <MessageSquare style={{ width: 24, height: 24, color: "var(--ink2)" }} />
        </div>
        <h3 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: "0 0 8px" }}>No reviews found</h3>
        <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
          Reviews will appear here when customers leave feedback.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {reviews.map((review) => {
        const initials = (review.profiles?.full_name || "Anonymous")
          .split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

        return (
          <div
            key={review.id}
            style={{
              borderRadius: 18, background: "var(--bg)", overflow: "hidden",
              border: `1px solid ${review.is_approved ? "var(--line)" : "rgba(242,194,50,0.30)"}`,
            }}
          >
            {/* Review body */}
            <div style={{ padding: "20px 24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Avatar + name */}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                    {review.profiles?.avatar_url ? (
                      <img
                        src={review.profiles.avatar_url}
                        alt=""
                        style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", border: "1px solid var(--line)", flexShrink: 0 }}
                      />
                    ) : (
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", font: "700 13px Archivo,sans-serif", color: "var(--ink2)", flexShrink: 0 }}>
                        {initials || "?"}
                      </div>
                    )}

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)" }}>
                          {review.profiles?.full_name || "Anonymous"}
                        </span>
                        {review.profiles?.email && (
                          <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {review.profiles.email}
                          </span>
                        )}
                        {review.is_verified_purchase && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "2px 8px", borderRadius: 999, background: "rgba(14,90,59,0.10)", color: "#0E5A3B" }}>
                            <CheckCircle style={{ width: 10, height: 10 }} />
                            Verified
                          </span>
                        )}
                        {!review.is_approved && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "2px 8px", borderRadius: 999, background: "rgba(242,194,50,0.14)", color: "#B8911A" }}>
                            <Clock style={{ width: 10, height: 10 }} />
                            Pending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Rating + product + date */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex" }}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          style={{ width: 13, height: 13, fill: s <= review.rating ? "#F2C232" : "none", color: s <= review.rating ? "#F2C232" : "var(--ink2)" }}
                        />
                      ))}
                    </div>
                    {review.products && (
                      <Link
                        href={`/products/${review.products.slug}`}
                        target="_blank"
                        style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", display: "inline-flex", alignItems: "center", gap: 4, textDecoration: "none" }}
                      >
                        {review.products.name}
                        <ExternalLink style={{ width: 11, height: 11 }} />
                      </Link>
                    )}
                    <span style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)" }}>
                      {new Date(review.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                    </span>
                  </div>

                  {review.title && (
                    <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", marginTop: 16, marginBottom: 0 }}>{review.title}</p>
                  )}
                  <p style={{ font: "400 13px/1.6 Archivo,sans-serif", color: "var(--ink2)", marginTop: 8, whiteSpace: "pre-line" }}>
                    {review.comment}
                  </p>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, flexWrap: "wrap" }}>
                  {!review.is_approved ? (
                    <button
                      onClick={() => handleApprove(review.id)}
                      disabled={isPending}
                      style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "7px 14px", borderRadius: 10, background: "rgba(14,90,59,0.10)", color: "#0E5A3B", border: "none", cursor: "pointer", opacity: isPending ? 0.5 : 1 }}
                    >
                      <CheckCircle style={{ width: 12, height: 12 }} />
                      Approve
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUnapprove(review.id)}
                      disabled={isPending}
                      style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "7px 14px", borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", color: "var(--ink2)", cursor: "pointer", opacity: isPending ? 0.5 : 1 }}
                    >
                      <XCircle style={{ width: 12, height: 12 }} />
                      Hide
                    </button>
                  )}
                  <button
                    onClick={() => setReplyingTo(replyingTo === review.id ? null : review.id)}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "7px 14px", borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", color: "var(--ink2)", cursor: "pointer" }}
                  >
                    <MessageSquare style={{ width: 12, height: 12 }} />
                    Reply
                  </button>
                  <button
                    onClick={() => handleDelete(review.id)}
                    disabled={isPending}
                    style={{ padding: 8, borderRadius: 8, background: "transparent", border: "none", color: "var(--ink2)", cursor: "pointer", display: "inline-flex", opacity: isPending ? 0.5 : 1 }}
                    title="Delete review"
                  >
                    <Trash2 style={{ width: 15, height: 15 }} />
                  </button>
                </div>
              </div>
            </div>

            {/* Existing replies */}
            {review.review_replies && review.review_replies.length > 0 && (
              <div style={{ background: "var(--bg2)", borderTop: "1px solid var(--line)", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
                {review.review_replies.map((reply) => (
                  <div key={reply.id} style={{ display: "flex", gap: 12 }}>
                    <CornerDownRight style={{ width: 15, height: 15, color: "#0E5A3B", marginTop: 2, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        {reply.is_admin_reply && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "#0E5A3B" }}>
                            <ShieldCheck style={{ width: 11, height: 11 }} />
                            Bazooka Team
                          </span>
                        )}
                        <span style={{ font: "400 10px Archivo,sans-serif", color: "var(--ink2)" }}>
                          {new Date(reply.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </span>
                        {!reply.is_visible && (
                          <span style={{ font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "2px 8px", borderRadius: 999, background: "rgba(192,57,43,0.08)", color: "#C0392B" }}>
                            Hidden
                          </span>
                        )}
                      </div>
                      <p style={{ font: "400 13px/1.6 Archivo,sans-serif", color: "var(--ink2)", marginTop: 6, whiteSpace: "pre-line" }}>
                        {reply.reply}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                      <button
                        onClick={() => handleToggleReplyVisibility(reply.id, reply.is_visible)}
                        disabled={isPending}
                        style={{ padding: 6, borderRadius: 8, background: "transparent", border: "none", color: "var(--ink2)", cursor: "pointer", display: "inline-flex", opacity: isPending ? 0.5 : 1 }}
                        title={reply.is_visible ? "Hide" : "Show"}
                      >
                        {reply.is_visible ? <Eye style={{ width: 13, height: 13 }} /> : <EyeOff style={{ width: 13, height: 13 }} />}
                      </button>
                      <button
                        onClick={() => handleDeleteReply(reply.id)}
                        disabled={isPending}
                        style={{ padding: 6, borderRadius: 8, background: "transparent", border: "none", color: "var(--ink2)", cursor: "pointer", display: "inline-flex", opacity: isPending ? 0.5 : 1 }}
                        title="Delete reply"
                      >
                        <Trash2 style={{ width: 13, height: 13 }} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Reply form */}
            {replyingTo === review.id && (
              <div style={{ background: "var(--bg2)", borderTop: "1px solid var(--line)", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "#0E5A3B" }}>
                  <ShieldCheck style={{ width: 13, height: 13 }} />
                  Reply as Bazooka Team
                </div>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={3}
                  placeholder="Thank you for your feedback..."
                  autoFocus
                  style={{ width: "100%", boxSizing: "border-box", background: "var(--bg)", border: "1px solid var(--line)", color: "var(--ink)", borderRadius: 10, padding: "12px 16px", font: "400 13px Archivo,sans-serif", outline: "none", resize: "none" }}
                />
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    onClick={() => handleSubmitReply(review.id)}
                    disabled={submittingReply || !replyText.trim()}
                    style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 44, padding: "0 20px", borderRadius: 999, background: "var(--ink)", color: "var(--bg)", font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", border: "none", cursor: submittingReply || !replyText.trim() ? "not-allowed" : "pointer", opacity: submittingReply || !replyText.trim() ? 0.5 : 1 }}
                  >
                    {submittingReply
                      ? <><Loader2 style={{ width: 12, height: 12 }} className="animate-spin" /> Posting...</>
                      : <><Send style={{ width: 12, height: 12 }} /> Post Reply</>}
                  </button>
                  <button
                    onClick={() => { setReplyingTo(null); setReplyText(""); }}
                    disabled={submittingReply}
                    style={{ height: 44, padding: "0 20px", borderRadius: 999, background: "transparent", border: "1px solid var(--line)", color: "var(--ink2)", font: "600 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", cursor: "pointer", opacity: submittingReply ? 0.5 : 1 }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
