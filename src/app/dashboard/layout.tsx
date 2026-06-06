import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import "./dashboard.css";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const user = session.user as any;

  async function logoutAction() {
    "use server";
    await signOut();
  }

  return (
    <div className="dashboard-layout">
      <Sidebar user={user} logoutAction={logoutAction} />
      <main className="content">{children}</main>
    </div>
  );
}
