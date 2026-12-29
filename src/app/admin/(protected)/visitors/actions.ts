"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { mutationClient } from "@/lib/admin/mutation";
import { ownDeviceCookie, ownDeviceOptions } from "@/lib/analytics/own-device";

export async function countOwnDevice(counted: boolean) {
  if (!await mutationClient()) return;
  (await cookies()).set(ownDeviceCookie, counted ? "0" : "1", ownDeviceOptions(process.env.NODE_ENV === "production"));
  revalidatePath("/admin/visitors");
}
