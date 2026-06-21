import { redirect } from "next/navigation";

/**
 * Home page — redirects to /new (the meeting form).
 */
export default function Home() {
  redirect("/new");
}
