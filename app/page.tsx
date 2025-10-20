import { redirect } from "next/navigation";

export default function Home() {
  redirect("/emoji");
  return <div>error</div>;
}
