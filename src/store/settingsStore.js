import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_DOCUMENT_RULES } from "@/constants/documents";
import { DEFAULT_THRESHOLDS } from "@/utils/expiry";
import { MAINTENANCE_TYPES } from "@/data/maintenance";

export const useSettingsStore = create(
  persist(
    (set, get) => ({
      thresholds: { ...DEFAULT_THRESHOLDS },
      reminderSettings: { 30: true, 14: true, 7: true, 3: true, 0: true },
      documentRules: structuredClone(DEFAULT_DOCUMENT_RULES),
      maintenanceTypes: structuredClone(MAINTENANCE_TYPES),

      setExpiringSoonDays: (days) =>
        set((state) => ({ thresholds: { ...state.thresholds, expiringSoonDays: days } })),

      toggleReminder: (interval) =>
        set((state) => ({
          reminderSettings: {
            ...state.reminderSettings,
            [interval]: !state.reminderSettings[interval],
          },
        })),

      setReminder: (payload) =>
        set((state) => ({ reminderSettings: { ...state.reminderSettings, ...payload } })),

      setDocumentRule: (category, vehicleType, months) =>
        set((state) => ({
          documentRules: {
            ...state.documentRules,
            [category]: {
              ...(state.documentRules[category] || {}),
              [vehicleType]: Number(months),
            },
          },
        })),

      removeDocumentRuleCategory: (category) =>
        set((state) => {
          const next = { ...state.documentRules };
          delete next[category];
          return { documentRules: next };
        }),

      addMaintenanceType: (item) =>
        set((state) => ({
          maintenanceTypes: state.maintenanceTypes.some((type) => type.key === item.key)
            ? state.maintenanceTypes
            : [...state.maintenanceTypes, item],
        })),

      removeMaintenanceType: (key) =>
        set((state) => ({
          maintenanceTypes: state.maintenanceTypes.filter((type) => type.key !== key),
        })),

      resetSettings: () =>
        set({
          thresholds: { ...DEFAULT_THRESHOLDS },
          reminderSettings: { 30: true, 14: true, 7: true, 3: true, 0: true },
          documentRules: structuredClone(DEFAULT_DOCUMENT_RULES),
          maintenanceTypes: structuredClone(MAINTENANCE_TYPES),
        }),

      getValidityMonths: (category, vehicleType) => {
        const rules = get().documentRules[category];
        if (!rules) return null;
        return rules[vehicleType] ?? null;
      },
    }),
    { name: "hvhy-settings", version: 1 }
  )
);
