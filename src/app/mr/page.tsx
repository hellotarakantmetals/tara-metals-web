import LocalHomePage, { localHomeMetadata } from "@/components/LocalHomePage";

export const revalidate = 60;

export const metadata = localHomeMetadata("mr");

export default function Page() {
  return <LocalHomePage lang="mr" />;
}
