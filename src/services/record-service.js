import { NotFoundError } from "../domain/errors.js";
import { validateRecordCreate, validateRecordUpdate } from "../lib/validation.js";

export class RecordService {
  constructor(recordRepository) {
    this.recordRepository = recordRepository;
  }

  async listRecords(filters) {
    return this.recordRepository.findAll(filters);
  }

  async getRecord(id) {
    const record = await this.recordRepository.findById(id);
    if (!record) {
      throw new NotFoundError("Financial record not found");
    }

    return record;
  }

  async createRecord(payload, actor) {
    validateRecordCreate(payload);
    return this.recordRepository.create({
      ...payload,
      createdByUserId: actor.id,
    });
  }

  async updateRecord(id, payload) {
    validateRecordUpdate(payload);

    const existingRecord = await this.recordRepository.findById(id);
    if (!existingRecord) {
      throw new NotFoundError("Financial record not found");
    }

    return this.recordRepository.update(id, payload);
  }

  async deleteRecord(id) {
    const removed = await this.recordRepository.delete(id);
    if (!removed) {
      throw new NotFoundError("Financial record not found");
    }
  }
}
