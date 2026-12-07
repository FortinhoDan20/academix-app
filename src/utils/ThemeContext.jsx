
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

const ThemeContext = createContext({
  currentTheme: "light",
  changeCurrentTheme: () => {},
});

const getInitialTheme = () => {
  try {
    const persistedTheme = localStorage.getItem("theme");

    return persistedTheme === "dark" ? "dark" : "light";
  } catch (error) {
    return "light";
  }
};

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  const changeCurrentTheme = (newTheme) => {
    if (newTheme !== "light" && newTheme !== "dark") {
      return;
    }

    setTheme(newTheme);

    try {
      localStorage.setItem("theme", newTheme);
    } catch (error) {
      console.error("Impossible de sauvegarder le thème :", error);
    }
  };

  useEffect(() => {
    const root = document.documentElement;

    // Appliquer le thème sur toute l'application
    root.classList.toggle("dark", theme === "dark");

    // Adapter les contrôles natifs du navigateur
    root.style.colorScheme = theme;

  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        currentTheme: theme,
        changeCurrentTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useThemeProvider = () => useContext(ThemeContext);
