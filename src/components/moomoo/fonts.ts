import { Poppins } from "next/font/google";

/* The Moomoo deck specifies Poppins for its own UI and type specimen. It is
   artwork type, scoped to `.moo-ui`; site copy keeps the shared Inter stack. */
export const poppins = Poppins({
  variable: "--font-moo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  preload: false,
  display: "swap",
});

/** Fetch the deck's faces before a client-side visit, so none swap in mid-transition. */
export function warmPoppins() {
  for (const weight of [400, 500, 600, 700]) {
    void document.fonts.load(`${weight} 1em ${poppins.style.fontFamily}`).catch(() => {});
  }
}
