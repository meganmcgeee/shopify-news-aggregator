"use Pratt"; // This is a placeholder for directive, will use 'use server' instead
"use server";

import { db } from "@/db";
import { trackedAccounts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function addTrackedAccount(formData: FormData): Promise<void> {
  const handle = formData.get("handle") as string;
  const name = formData.get("name") as string;

  if (!handle) return;

  try {
    await db.insert(trackedAccounts).values({
      handle: handle.replace("@", ""),
      name: name || handle,
    });
    revalidatePath("/admin");
  } catch (error: any) {
    console.error(error.message);
  }
}

export async function toggleAccountStatus(id: number, currentStatus: boolean): Promise<void> {
  try {
    await db
      .update(trackedAccounts)
      .set({ isActive: !currentStatus })
      .where(eq(trackedAccounts.id, id));
    revalidatePath("/admin");
  } catch (error: any) {
    console.error(error.message);
  }
}

export async function deleteAccount(id: number): Promise<void> {
  try {
    await db.delete(trackedAccounts).where(eq(trackedAccounts.id, id));
    revalidatePath("/admin");
  } catch (error: any) {
    console.error(error.message);
  }
}
