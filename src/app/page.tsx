import { ClientApp } from "@/ClientApp";
import { getAnnouncement } from "@/features/announcement/getAnnouncement";

// Re-check the announcement (latest blog post) every 5 minutes.
export const revalidate = 300;

export default async function Home() {
  const announcement = await getAnnouncement();
  return <ClientApp announcement={announcement} />;
}
