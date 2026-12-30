import { PageTransition, ScrollProgress } from "@/components/ui/motion";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ScrollProgress />
      <PageTransition>{children}</PageTransition>
    </>
  );
}
