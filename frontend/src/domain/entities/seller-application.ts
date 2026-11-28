import type { IsoDateString } from "./common";

export type SellerApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface SellerApplicationInput {
  storeName: string;
  description?: string;
}

export interface SellerApplicationResult {
  id: string;
  userId: string;
  applicantName: string;
  storeName: string;
  description?: string | null;
  status: SellerApplicationStatus;
  rejectionReason?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: IsoDateString | null;
  createdAt: IsoDateString;
}
