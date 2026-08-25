import React, { useState } from "react";
import { Category } from "../types";
import { CATEGORY_ICON_OPTIONS } from "../constants/categoryEmojis";
import { createCategory, deleteCategory, updateCategory } from "../services/api";
import { Button, Modal, SelectBox, TextField } from "../vibes";
import { COLORS } from "../constants/colors";
import { Notification } from "./Notification";

interface CategoryManagementProps {
  categories: Category[];
  onCategoriesChanged: () => Promise<void>;
  isAddOpen?: boolean;
  onAddClose?: () => void;
}

const emptyForm = { name: "", icon: CATEGORY_ICON_OPTIONS[0] };

export default function CategoryManagement({
  categories,
  onCategoriesChanged,
  isAddOpen = false,
  onAddClose,
}: CategoryManagementProps) {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  React.useEffect(() => {
    if (isAddOpen) openCreate();
  }, [isAddOpen]);

  const openCreate = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setError("");
    setIsModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditingCategory(category);
    setForm({ name: category.name, icon: category.icon });
    setError("");
    setIsModalOpen(true);
  };

  const saveCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Category name cannot be empty");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, form.name.trim(), form.icon);
      } else {
        await createCategory(form.name.trim(), form.icon);
      }
      await onCategoriesChanged();
      setIsModalOpen(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeCategory = async (category: Category) => {
    try {
      await deleteCategory(category.id);
      await onCategoriesChanged();
      setCategoryToDelete(null);
    } catch (deleteError) {
      setNotificationMessage(
        deleteError instanceof Error ? deleteError.message : "Unable to delete category",
      );
    }
  };

  const pageStyle: React.CSSProperties = {
    padding: "48px 64px",
    minHeight: "100vh",
    background: COLORS.secondary.s01,
  };
  const headerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "32px",
  };
  const titleStyle: React.CSSProperties = {
    fontSize: "40px",
    fontWeight: 700,
    color: COLORS.secondary.s10,
    margin: 0,
  };
  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    backgroundColor: COLORS.background.main,
    border: `1px solid ${COLORS.border}`,
  };
  const cellStyle: React.CSSProperties = {
    padding: "0.75rem",
    textAlign: "left",
    borderBottom: `1px solid ${COLORS.border}`,
    color: COLORS.text.primary,
  };

  return (
    <div style={pageStyle}>
      {notificationMessage && (
        <Notification
          message={notificationMessage}
          onClose={() => setNotificationMessage("")}
        />
      )}
      <div style={headerStyle}>
        <h1 style={titleStyle}>Manage Categories</h1>
        <Button onClick={openCreate}>Add Category</Button>
      </div>
      <div style={{ maxHeight: "520px", overflowY: "auto" }}>
        <table style={tableStyle}>
          <thead>
            <tr><th style={cellStyle}>Icon</th><th style={cellStyle}>Category</th><th style={cellStyle}>Actions</th></tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td style={cellStyle}>{category.icon}</td>
                <td style={cellStyle}>{category.name}</td>
                <td style={cellStyle}>
                  <span style={{ display: "flex", gap: "8px" }}>
                    <Button size="small" variant="secondary" onClick={() => openEdit(category)}>Edit</Button>
                    <Button size="small" variant="danger" onClick={() => setCategoryToDelete(category)}>Delete</Button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        title="Delete Category"
      >
        <p style={{ color: COLORS.text.primary }}>
          Delete {categoryToDelete?.name}?
        </p>
        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
          <Button variant="secondary" onClick={() => setCategoryToDelete(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => categoryToDelete && removeCategory(categoryToDelete)}>
            Delete
          </Button>
        </div>
      </Modal>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); onAddClose?.(); }} title={editingCategory ? "Edit Category" : "Add Category"}>
        <form onSubmit={saveCategory} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <TextField label="Category name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} error={error} required autoFocus />
          <SelectBox label="Icon" options={CATEGORY_ICON_OPTIONS.map((icon) => ({ value: icon, label: icon }))} value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })} required />
          <div style={{ display: "flex", gap: "8px" }}>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save"}</Button>
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
