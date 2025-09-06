import { useState, useEffect } from 'react';
import { UserContext } from './UserContext';

export const UserProvider = ({ children }) => {
  const [utilizator, setUtilizator] = useState(() => {
    // Încercăm să preluăm datele din localStorage
    const localData = localStorage.getItem('utilizator');
    return localData ? JSON.parse(localData) : null;
  });

  useEffect(() => {
    if (utilizator) {
      localStorage.setItem('utilizator', JSON.stringify(utilizator));
    } else {
      localStorage.removeItem('utilizator');
    }
  }, [utilizator]);

  return (
    <UserContext.Provider value={{ utilizator, setUtilizator }}>
      {children}
    </UserContext.Provider>
  );
};
