import { Counter } from "@/components/counter";
import { Footer } from "@/components/footer";

export default function App() {
  return (
    <div className="flex min-h-screen min-w-90 flex-col gap-6 bg-zinc-100 pt-6 dark:bg-zinc-900">
      <h1 className="text-center text-2xl font-black">
        WXT <span className="font-extralight italic">Example</span>
      </h1>

      <div>
        <Counter />
      </div>

      <div>
        <Footer />
      </div>
    </div>
  );
}
