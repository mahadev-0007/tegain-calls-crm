"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createPackage(input: { name: string; price: number }) {
  const supabase = await createClient();
  const name = input.name.trim();
  const price = Math.round(input.price);

  if (!name) throw new Error("Package name is required");
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Price must be greater than zero");
  }

  const { data: last } = await supabase
    .from("packages")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  let slug = slugify(name);
  const { data: existing } = await supabase
    .from("packages")
    .select("slug")
    .like("slug", `${slug}%`);

  if (existing?.length) {
    const taken = new Set(existing.map((p) => p.slug));
    if (taken.has(slug)) {
      let i = 2;
      while (taken.has(`${slug}-${i}`)) i++;
      slug = `${slug}-${i}`;
    }
  }

  const { data, error } = await supabase
    .from("packages")
    .insert({
      name,
      price,
      slug,
      sort_order: (last?.sort_order ?? 0) + 1,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/settings");
  revalidatePath("/leads");
  return data;
}

export async function updatePackage(
  id: string,
  input: { name: string; price: number; is_active?: boolean }
) {
  const supabase = await createClient();
  const name = input.name.trim();
  const price = Math.round(input.price);

  if (!name) throw new Error("Package name is required");
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Price must be greater than zero");
  }

  const { data, error } = await supabase
    .from("packages")
    .update({
      name,
      price,
      ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/settings");
  revalidatePath("/leads");
  return data;
}

export async function togglePackageActive(id: string, isActive: boolean) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("packages")
    .update({ is_active: isActive })
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/settings");
  revalidatePath("/leads");
  return data;
}