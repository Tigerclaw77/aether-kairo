import { MainCommandPanel } from "@/components/dashboard/main-command-panel";
import { RightSidebar } from "@/components/dashboard/right-sidebar";
import { UnitSidebar } from "@/components/dashboard/unit-sidebar";

export default function Home() {
  return (
    <div className="min-h-screen px-4 py-4">
      <div className="mx-auto grid max-w-[1800px] gap-4 xl:grid-cols-[320px_minmax(0,1fr)_340px]">
        <UnitSidebar />
        <MainCommandPanel />
        <RightSidebar />
      </div>
    </div>
  );
}
