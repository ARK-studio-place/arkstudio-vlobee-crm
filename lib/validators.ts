import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  brand: z.string().min(1),
  model: z.string().min(1),
  ram: z.string().optional(),
  storage: z.string().optional(),
  color: z.string().optional(),
  price: z.coerce.number().positive(),
  compareAtPrice: z.coerce.number().nonnegative().optional().nullable(),
  stock: z.coerce.number().int().nonnegative(),
  description: z.string().min(8),
  specsText: z.string().optional(),
  imagesText: z.string().min(1),
  isFeatured: z.boolean().optional(),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2),
  phone: z.string().min(8),
  email: z.string().email().optional().or(z.literal("")),
  addressLine1: z.string().min(4),
  addressLine2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(3),
  country: z.string().min(2),
  paymentMethod: z.literal("cod"),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

export const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
]);
