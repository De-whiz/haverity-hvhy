import { useDataStore } from "@/store/dataStore";
import { generateDocumentId } from "@/data/documents";
import { DOCUMENT_CATEGORY_MAP } from "@/constants/documents";
import { delay } from "./api";

export const documentService = {
  async list(ownerId) {
    await delay(250);
    return useDataStore.getState().documents.filter((document) => document.ownerId === ownerId);
  },

  async getById(id) {
    await delay(150);
    return useDataStore.getState().documents.find((document) => document.id === id) || null;
  },

  async create(payload) {
    await delay(700);
    const category = DOCUMENT_CATEGORY_MAP[payload.category];
    const document = {
      id: generateDocumentId(),
      name: category?.label || payload.category,
      verificationStatus: "pending",
      versions: [],
      uploadedAt: new Date().toISOString(),
      fileName: payload.fileName || `${payload.category}-document.pdf`,
      fileType: payload.fileType || "application/pdf",
      fileSize: payload.fileSize || 0,
      ...payload,
    };
    const state = useDataStore.getState();
    state.addDocument(document);
    state.addActivity({
      id: `a-${Date.now().toString(36)}`,
      userId: document.ownerId,
      description: `Uploaded ${document.name}`,
      type: "document",
      createdAt: new Date().toISOString(),
    });
    return document;
  },

  async renew(id, payload) {
    await delay(700);
    const state = useDataStore.getState();
    const existing = state.documents.find((document) => document.id === id);
    if (!existing) throw new Error("Document not found.");
    const previousVersion = {
      id: `${existing.id}-v${(existing.versions?.length || 0) + 2}`,
      issueDate: existing.issueDate,
      expirationDate: existing.expirationDate,
      fileName: existing.fileName,
      uploadedAt: existing.uploadedAt,
      note: "Previous record retained after renewal",
    };
    const updated = {
      ...existing,
      issueDate: payload.issueDate,
      expirationDate: payload.expirationDate,
      number: payload.number || existing.number,
      fileName: payload.fileName || existing.fileName,
      fileType: payload.fileType || existing.fileType,
      fileSize: payload.fileSize || existing.fileSize,
      verificationStatus: "pending",
      uploadedAt: new Date().toISOString(),
      versions: [previousVersion, ...(existing.versions || [])],
    };
    state.updateDocument(id, updated);
    state.addActivity({
      id: `a-${Date.now().toString(36)}`,
      userId: existing.ownerId,
      description: `Renewed ${existing.name} for ${existing.number}`,
      type: "document",
      createdAt: new Date().toISOString(),
    });
    return updated;
  },

  async update(id, patch) {
    await delay(400);
    useDataStore.getState().updateDocument(id, patch);
    return { ok: true };
  },

  async remove(id) {
    await delay(300);
    const state = useDataStore.getState();
    const existing = state.documents.find((document) => document.id === id);
    if (existing) {
      useDataStore.setState({
        documents: state.documents.filter((document) => document.id !== id),
      });
    }
    return { ok: true };
  },
};
