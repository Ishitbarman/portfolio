import { PageEnter } from "@/components/PageEnter";

// Re-mounts on every project navigation, so each project page fades in.
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageEnter>{children}</PageEnter>;
}
