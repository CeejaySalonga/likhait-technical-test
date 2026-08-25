import React, { useCallback, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import HistoryPage from "./pages/HistoryPage";
import CategoryManagement from "./components/CategoryManagement";
import { Category } from "./types";
import { fetchCategories } from "./services/api";
import { COLORS } from "./constants/colors";

function App() {
  const [currentPage, setCurrentPage] = useState("history");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const loadCategories = useCallback(async () => {
    const data = await fetchCategories();
    setCategories(data);
  }, []);

  useEffect(() => {
    loadCategories().catch((error) => console.error("Error fetching categories:", error));
  }, [loadCategories]);

  const appStyle: React.CSSProperties = {
    display: "flex",
    minHeight: "100vh",
    background: COLORS.secondary.s01,
  };

  const mainStyle: React.CSSProperties = {
    flex: 1,
    marginLeft: isSidebarCollapsed ? "80px" : "360px",
    transition: "margin-left 0.3s ease",
  };

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div style={appStyle}>
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />
      <main style={mainStyle}>
        {currentPage === "history" && (
          <HistoryPage
            expenseCategories={categories}
            onAddCategory={() => {
              setCurrentPage("categories");
              setIsAddCategoryOpen(true);
            }}
          />
        )}
        {currentPage === "categories" && (
          <CategoryManagement
            categories={categories}
            onCategoriesChanged={loadCategories}
            isAddOpen={isAddCategoryOpen}
            onAddClose={() => setIsAddCategoryOpen(false)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
