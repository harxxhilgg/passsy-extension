import { useCounterStore } from "@/stores/useCounter";
import { Button } from "./ui/button";
import { CircleExclamationPoint } from "lucide-react";

export function Counter() {
  const counter = useCounterStore((state) => state.counter);
  const increase = useCounterStore((state) => state.increase);
  const decrease = useCounterStore((state) => state.decrease);
  const reset = useCounterStore((state) => state.reset);

  return (
    <div className="flex flex-col items-center gap-4">
      <h2 className="flex gap-2 text-lg">Counter: {counter}</h2>

      <div className="flex gap-2">
        <Button
          variant={"destructive"}
          size={"xs"}
          onClick={decrease}
          className="duration-200 active:scale-95"
        >
          Decrease
        </Button>

        <Button
          variant={"outline"}
          size={"xs"}
          onClick={reset}
          className="duration-200 active:scale-95"
        >
          Reset
        </Button>

        <Button
          variant={"default"}
          size={"xs"}
          onClick={increase}
          className="duration-200 active:scale-95"
        >
          Increase
        </Button>
      </div>

      <div className="flex gap-2 items-center">
        <CircleExclamationPoint className="size-3 text-muted-foreground" />
        <p className="text-muted-foreground">right-click to open console</p>
      </div>
    </div>
  );
}
