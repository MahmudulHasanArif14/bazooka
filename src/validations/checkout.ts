import { z } from "zod";

export const checkoutSchema = z
  .object({
    fullName: z.string().min(2, "Full name is required"),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(10, "Phone number must be at least 10 digits"),
    addressLine1: z.string().min(5, "Address is required"),
    city: z.string().min(2, "City is required"),
    area: z.string().optional(),
    postalCode: z.string().optional(),
    deliveryNotes: z.string().optional(),
    ward: z.union([z.number(), z.literal("")]).optional(),
    mahalla: z.string().optional(),
    paymentMethod: z.enum(["cash_on_delivery"]),
  })
  .refine(
    (data) =>
      data.city !== "Sylhet" ||
      (typeof data.ward === "number" && data.ward > 0 && !!data.mahalla),
    {
      message: "Ward and Area are required for Sylhet deliveries.",
      path: ["ward"],
    },
  )
  .refine(
    (data) =>
      data.city === "Sylhet" ||
      (typeof data.area === "string" && data.area.trim().length >= 2),
    {
      message: "Area is required.",
      path: ["area"],
    },
  );

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;