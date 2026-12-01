export interface FaultScenario {
  code: string;
  component: string;
  description: string;
  aiAnalysis: string;
  recommendation: string;
}

export const ecuFaults: Record<string, FaultScenario> = {
  P0300: {
    code: "P0300",
    component: "Cylinder Misfire Detected",
    description: "Wykryto wypadanie zapłonów na losowych cylindrach. Niestabilna praca silnika.",
    aiAnalysis: "Analiza telemetryczna wykazuje nagły spadek efektywności spalania oraz anomalie w obciążeniu silnika. Korekty krótko-terminowe paliwa (STFT) gwałtownie rosną.",
    recommendation: "Sprawdź stan świec zapłonowych oraz cewek pod kątem przebicia. Zweryfikuj stabilność napięcia na magistrali zasilającej cewki."
  },
  P0130: {
    code: "P0130",
    component: "Lambda Sensor Circuit Malfunction",
    description: "Błąd obwodu elektrycznego sondy lambda (Bank 1, Czujnik 1).",
    aiAnalysis: "Sygnał napięciowy z sondy lambda zawiesił się na wartości 0.1V (mieszanka uboga). Brak reakcji na dynamiczne zmiany otwarcia przepustnicy.",
    recommendation: "Wymagana weryfikacja wiązki elektrycznej sondy. W przypadku braku uszkodzeń mechanicznych przewodów, sensor kwalifikuje się do wymiany."
  }
};