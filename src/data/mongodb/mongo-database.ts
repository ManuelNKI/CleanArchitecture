import mongoose from "mongoose";

interface Options {
  mongoUrl: string;
  dbName: string;
}

export class MongoDatabase {
  private static instance: MongoDatabase;
  private isConnected: boolean = false;

  private constructor() {}

  static getInstance(): MongoDatabase {
    if (!MongoDatabase.instance) {
      MongoDatabase.instance = new MongoDatabase();
    }
    return MongoDatabase.instance;
  }

  async connect(options: Options) {
    if (this.isConnected) {
      console.log("Already connected to MongoDB");
      return true;
    }

    const { dbName, mongoUrl } = options;
    try {
      await mongoose.connect(mongoUrl, {
        dbName: dbName,
      });
      this.isConnected = true;
      console.log("Connected to MongoDB");
      return true;
    } catch (error) {
      console.error("Error connecting to MongoDB:");
      throw error;
    }
  }

  async disconnect() {
    if (!this.isConnected) {
      return;
    }
    await mongoose.disconnect();
    this.isConnected = false;
    console.log("Disconnected from MongoDB");
  }
}
