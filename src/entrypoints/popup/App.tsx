import wxtLogo from "/wxt.svg";
import { useState } from "react";

import reactLogo from "@/assets/react.svg";

function App() {
  const [count, setCount] = useState<number>(0);

  return (
    <div className="flex min-h-screen min-w-[320px] flex-col items-center justify-center bg-white p-8 text-center text-[#213547] dark:bg-[#242424] dark:text-white/87">
      <div className="flex justify-center">
        <a href="https://wxt.dev" target="_blank" rel="noreferrer">
          <img
            src={wxtLogo}
            className="h-24 p-6 transition-[filter] duration-300 will-change-[filter] hover:drop-shadow-[0_0_2em_#54bc4ae0]"
            alt="WXT logo"
          />
        </a>

        <a href="https://react.dev" target="_blank" rel="noreferrer">
          <img
            src={reactLogo}
            className="h-24 p-6 transition-[filter] duration-300 will-change-[filter] hover:drop-shadow-[0_0_2em_#61dafbaa] motion-safe:animate-[spin_20s_linear_infinite]"
            alt="React logo"
          />
        </a>
      </div>

      <h1 className="text-[3.2em] leading-[1.1] font-bold">WXT + React</h1>

      <div className="p-8">
        <button
          onClick={() => setCount((count) => count + 1)}
          className="cursor-pointer rounded-lg border border-transparent bg-[#f9f9f9] px-5 py-2.5 text-base font-medium transition-colors duration-200 hover:border-[#646cff] focus-visible:outline-4 focus-visible:outline-[#646cff] dark:bg-[#1a1a1a]"
        >
          count is {count}
        </button>

        <p className="mt-4">
          Edit <code>entrypoints/popup/App.tsx</code> and save to test HMR
        </p>
      </div>

      <p className="text-[#888]">
        Click on the WXT and React logos to learn more
      </p>
    </div>
  );
}

export default App;
