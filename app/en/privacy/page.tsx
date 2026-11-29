import type { Metadata } from "next";
import { PrivacyContent } from "@/components/PrivacyContent";
export const metadata: Metadata = { title: "Privacy & cookies — Anton Lopatin" };
export default function PrivacyPage() { return <PrivacyContent english />; }
