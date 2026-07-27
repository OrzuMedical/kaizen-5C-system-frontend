import React from "react";

export interface ColumnDefinition<T> {
  key: keyof T | "actions";
  label: string;
  numeric?: boolean;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
}

export interface OTableAction<T> {
  type: "edit" | "delete" | "custom";
  label?: string;
  onClick: (item: T) => void;
  icon?: React.ReactNode;
  isVisible?: (item: T) => boolean;
}
