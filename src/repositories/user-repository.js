export class UserRepository {
  constructor(database) {
    this.database = database;
  }

  async findAll() {
    const data = await this.database.read();
    return data.users;
  }

  async findById(id) {
    const data = await this.database.read();
    return data.users.find((user) => user.id === id) ?? null;
  }

  async findByApiKey(apiKey) {
    const data = await this.database.read();
    return data.users.find((user) => user.apiKey === apiKey) ?? null;
  }

  async findByEmail(email) {
    const data = await this.database.read();
    return data.users.find((user) => user.email === email.toLowerCase()) ?? null;
  }

  async create(payload) {
    const updatedData = await this.database.transaction((data) => {
      const user = this.database.createUserRecord({
        ...payload,
        id: data.meta.nextUserId,
      });

      data.meta.nextUserId += 1;
      data.users.push(user);
      return data;
    });

    return updatedData.users.at(-1);
  }

  async update(id, changes) {
    const updatedData = await this.database.transaction((data) => {
      const user = data.users.find((entry) => entry.id === id);

      if (!user) {
        return data;
      }

      if (changes.name !== undefined) {
        user.name = changes.name.trim();
      }

      if (changes.email !== undefined) {
        user.email = changes.email.trim().toLowerCase();
      }

      if (changes.role !== undefined) {
        user.role = changes.role;
      }

      if (changes.status !== undefined) {
        user.status = changes.status;
      }

      user.updatedAt = new Date().toISOString();
      return data;
    });

    return updatedData.users.find((user) => user.id === id) ?? null;
  }
}
