import type { Metadata } from "next";
import { PrivacyContent } from "@/components/PrivacyContent";
export const metadata: Metadata = { title: "Данные и cookies — Антон Лопатин" };
export default function PrivacyPage() { return <PrivacyContent />; }
