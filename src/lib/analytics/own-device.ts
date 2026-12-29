/** Set in the owner's browsers only: "1" leaves their page views out, "0" counts them for a test. Visitors get no cookie. */
export const ownDeviceCookie = "nkex-own-device";

export function ownDeviceOptions(secure: boolean) {
  return { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 400 * 24 * 60 * 60 } as const;
}
