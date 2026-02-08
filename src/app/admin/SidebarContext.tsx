import { createContext } from 'react';

interface SidebarContextType {
  isSidebarOpen: boolean;
  setIsOpen: (value: boolean) => void;
}

export const SidebarContext = createContext<SidebarContextType>({
  isSidebarOpen: true,
  setIsOpen: () => {},
}); 