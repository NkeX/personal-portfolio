import "server-only";
import { revalidatePath } from "next/cache";

export function refreshPublicSite() {
  revalidatePath("/[lang]", "layout");
}
