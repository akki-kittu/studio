import { HospitalFinder } from "@/components/hospital-finder";
import { Hospital } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <Hospital className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold tracking-tight font-headline">
                SmartRoute Hospital Navigator
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <HospitalFinder />
      </main>

      <footer className="py-6 md:px-8 md:py-0 bg-transparent">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built with 💙 for emergency responders.
          </p>
        </div>
      </footer>
    </div>
  );
}
