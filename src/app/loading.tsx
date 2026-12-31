import { WashLoader } from "@/components/ui/wash-loader";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-white">
      <WashLoader label="Washing up your page…" />
    </div>
  );
}
