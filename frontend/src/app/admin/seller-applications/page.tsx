import type { Metadata } from "next";
import { AdminSellerApplicationsView } from "@/presentation/views/admin/admin-seller-applications-view";

export const metadata: Metadata = { title: "Solicitações de vendedor" };

export default function AdminSellerApplicationsPage() {
  return <AdminSellerApplicationsView />;
}
