import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Application, ApplicationFormValues } from "../schemas/applicationSchema";
import { loadApplications, saveApplications } from "../storage/applicationStorage";

type ApplicationsContextValue = {
  applications: Application[];
  isLoading: boolean;
  addApplication: (values: ApplicationFormValues) => void;
  updateApplication: (id: string, values: ApplicationFormValues) => void;
  removeApplication: (id: string) => void;
  getApplication: (id: string) => Application | undefined;
};

const ApplicationsContext = createContext<ApplicationsContextValue | null>(null);

export function ApplicationsProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadApplications().then((stored) => {
      setApplications(stored);
      setIsLoading(false);
    });
  }, []);

  function commit(next: Application[]) {
    setApplications(next);
    saveApplications(next);
  }

  function addApplication(values: ApplicationFormValues) {
    commit([...applications, { ...values, id: Date.now().toString() }]);
  }

  function updateApplication(id: string, values: ApplicationFormValues) {
    commit(applications.map((app) => (app.id === id ? { ...values, id } : app)));
  }

  function removeApplication(id: string) {
    commit(applications.filter((app) => app.id !== id));
  }

  function getApplication(id: string) {
    return applications.find((app) => app.id === id);
  }

  return (
    <ApplicationsContext.Provider
      value={{ applications, isLoading, addApplication, updateApplication, removeApplication, getApplication }}
    >
      {children}
    </ApplicationsContext.Provider>
  );
}

export function useApplications() {
  const ctx = useContext(ApplicationsContext);
  if (!ctx) throw new Error("useApplications must be used inside ApplicationsProvider");
  return ctx;
}