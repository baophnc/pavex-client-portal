import { permanentRedirect } from "next/navigation";

export default function LegacyPostOfficesPage() {
  permanentRedirect("/network");
}
