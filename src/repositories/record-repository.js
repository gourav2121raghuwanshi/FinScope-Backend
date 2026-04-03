import { toIsoDate } from "../lib/date.js";

export class RecordRepository {
  constructor(database) {
    this.database = database;
  }

  async findAll(filters = {}) {
    const data = await this.database.read();
    return data.records
      .filter((record) => {
        if (filters.type && record.type !== filters.type) {
          return false;
        }

        if (filters.category && record.category.toLowerCase() !== filters.category.toLowerCase()) {
          return false;
        }

        if (filters.from && new Date(record.date) < new Date(filters.from)) {
          return false;
        }

        if (filters.to && new Date(record.date) > new Date(filters.to)) {
          return false;
        }

        return true;
      })
      .sort((left, right) => new Date(right.date) - new Date(left.date));
  }

  async findById(id) {
    const data = await this.database.read();
    return data.records.find((record) => record.id === id) ?? null;
  }

  async create(payload) {
    const updatedData = await this.database.transaction((data) => {
      const now = new Date().toISOString();

      data.records.push({
        id: data.meta.nextRecordId,
        amount: payload.amount,
        type: payload.type,
        category: payload.category.trim(),
        date: toIsoDate(payload.date),
        notes: payload.notes?.trim() ?? "",
        createdByUserId: payload.createdByUserId,
        createdAt: now,
        updatedAt: now,
      });

      data.meta.nextRecordId += 1;
      return data;
    });

    return updatedData.records.at(-1);
  }

  async update(id, changes) {
    const updatedData = await this.database.transaction((data) => {
      const record = data.records.find((entry) => entry.id === id);

      if (!record) {
        return data;
      }

      if (changes.amount !== undefined) {
        record.amount = changes.amount;
      }

      if (changes.type !== undefined) {
        record.type = changes.type;
      }

      if (changes.category !== undefined) {
        record.category = changes.category.trim();
      }

      if (changes.date !== undefined) {
        record.date = toIsoDate(changes.date);
      }

      if (changes.notes !== undefined) {
        record.notes = changes.notes?.trim() ?? "";
      }

      record.updatedAt = new Date().toISOString();
      return data;
    });

    return updatedData.records.find((record) => record.id === id) ?? null;
  }

  async delete(id) {
    let removed = false;

    await this.database.transaction((data) => {
      const initialLength = data.records.length;
      data.records = data.records.filter((record) => record.id !== id);
      removed = data.records.length !== initialLength;
      return data;
    });

    return removed;
  }
}
