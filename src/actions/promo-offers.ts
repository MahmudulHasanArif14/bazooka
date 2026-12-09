"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!profile || !["admin", "super_admin"].includes(profile.role)) {
    throw new Error("Forbidden");
  }
  return supabase;
}

export async function createPromoOffer(formData: FormData) {
  const supabase = await requireAdmin();

  const imageFile = formData.get("image_file") as File | null;
  let image_url = (formData.get("image_url") as string) || null;

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split(".").pop();
    const path = `${Date.now()}.${ext}`;
    const { data: upload, error: uploadError } = await supabase.storage
      .from("promo-images")
      .upload(path, imageFile, { upsert: true });
    if (!uploadError && upload) {
      const { data: pub } = supabase.storage.from("promo-images").getPublicUrl(upload.path);
      image_url = pub.publicUrl;
    }
  }

  const { error } = await supabase.from("promo_offers").insert({
    badge_text: (formData.get("badge_text") as string) || null,
    title: formData.get("title") as string,
    subtitle: (formData.get("subtitle") as string) || null,
    description: (formData.get("description") as string) || null,
    promo_code: (formData.get("promo_code") as string) || null,
    cta_text: (formData.get("cta_text") as string) || "Shop now",
    cta_link: (formData.get("cta_link") as string) || "/products",
    image_url,
    bg_color: (formData.get("bg_color") as string) || "#1B4332",
    text_color: (formData.get("text_color") as string) || "#ffffff",
    is_active: formData.get("is_active") === "true",
    sort_order: parseInt((formData.get("sort_order") as string) || "0", 10),
  });

  if (error) throw new Error(error.message);

  revalidatePath("/admin/promo-offers");
  revalidatePath("/");
  redirect("/admin/promo-offers");
}

export async function updatePromoOffer(id: string, formData: FormData) {
  const supabase = await requireAdmin();

  const imageFile = formData.get("image_file") as File | null;
  let image_url = (formData.get("image_url") as string) || null;

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split(".").pop();
    const path = `${Date.now()}.${ext}`;
    const { data: upload, error: uploadError } = await supabase.storage
      .from("promo-images")
      .upload(path, imageFile, { upsert: true });
    if (!uploadError && upload) {
      const { data: pub } = supabase.storage.from("promo-images").getPublicUrl(upload.path);
      image_url = pub.publicUrl;
    }
  }

  const { error } = await supabase.from("promo_offers").update({
    badge_text: (formData.get("badge_text") as string) || null,
    title: formData.get("title") as string,
    subtitle: (formData.get("subtitle") as string) || null,
    description: (formData.get("description") as string) || null,
    promo_code: (formData.get("promo_code") as string) || null,
    cta_text: (formData.get("cta_text") as string) || "Shop now",
    cta_link: (formData.get("cta_link") as string) || "/products",
    image_url,
    bg_color: (formData.get("bg_color") as string) || "#1B4332",
    text_color: (formData.get("text_color") as string) || "#ffffff",
    is_active: formData.get("is_active") === "true",
    sort_order: parseInt((formData.get("sort_order") as string) || "0", 10),
  }).eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/promo-offers");
  revalidatePath("/");
  redirect("/admin/promo-offers");
}

export async function deletePromoOffer(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("promo_offers").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/promo-offers");
  revalidatePath("/");
}

export async function togglePromoOfferActive(id: string, is_active: boolean) {
  const supabase = await requireAdmin();
  await supabase.from("promo_offers").update({ is_active }).eq("id", id);
  revalidatePath("/admin/promo-offers");
  revalidatePath("/");
}
