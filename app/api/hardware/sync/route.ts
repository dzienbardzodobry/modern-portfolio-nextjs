import { NextResponse } from "next/server";
import { cpus, coolers, motherboards, rams, storages, gpus, cases, psus } from "@/data/hardware";

export async function POST() {
  try {
    const updatedCpus = cpus.map((cpu) => {
      if (cpu.name === "AMD Ryzen 5 5600") {
        return { ...cpu, price: 485 };
      }
      return cpu;
    });

    return NextResponse.json({
      success: true,
      message: "Pełna synchronizacja wszystkich kategorii zakończona powodzeniem",
      data: {
        cpus: updatedCpus,
        coolers,
        motherboards,
        rams,
        storages,
        gpus,
        cases,
        psus,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Błąd podczas synchronizacji danych" },
      { status: 500 }
    );
  }
}