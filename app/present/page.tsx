import type { Metadata } from "next";
import Classroom from "@/components/present/Classroom";

export const metadata: Metadata = { title: "ابدأ حصة" };

export default function PresentPage() {
  return <Classroom />;
}
