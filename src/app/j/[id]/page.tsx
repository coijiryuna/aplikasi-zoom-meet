import { redirect } from "next/navigation";

export default function JoinRedirect({ params }: { params: { id: string } }) {
  // Simple redirect to the home page with the room parameter
  redirect(`/?room=${params.id}`);
}
