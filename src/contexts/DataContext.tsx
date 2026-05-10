import { createContext, useContext, useState, ReactNode } from 'react';

interface DataContextType {
  workingData: any[] | null;
  setWorkingData: (data: any[] | null) => void;
  datasetName: string;
  setDatasetName: (name: string) => void;
  dataSource: string;
  setDataSource: (source: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [workingData, setWorkingData] = useState<any[] | null>(null);
  const [datasetName, setDatasetName] = useState('');
  const [dataSource, setDataSource] = useState('');

  return (
    <DataContext.Provider value={{
      workingData,
      setWorkingData,
      datasetName,
      setDatasetName,
      dataSource,
      setDataSource
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
};
