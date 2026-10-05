import mongoose from "mongoose";
import dns from "node:dns";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

// Use Google DNS to avoid local SRV DNS resolution issues on Windows
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const LOCAL_URI = process.env.LOCAL_MONGO_URI || "mongodb://127.0.0.1:27017/vistara_ai";
const ATLAS_URI = process.env.MONGO_URI;

if (!ATLAS_URI) {
  console.error("❌ MONGO_URI (Atlas connection string) is missing in .env");
  process.exit(1);
}

async function migrate() {
  console.log("=========================================");
  console.log("🚀 Starting Local to Atlas DB Migration");
  console.log("=========================================");

  let localConn, atlasConn;

  try {
    console.log(`\n📡 1. Connecting to Local MongoDB: ${LOCAL_URI} ...`);
    localConn = await mongoose.createConnection(LOCAL_URI, {
      serverSelectionTimeoutMS: 5000,
    }).asPromise();
    console.log("✅ Connected to Local MongoDB successfully.");

    console.log(`\n📡 2. Connecting to Atlas MongoDB ...`);
    atlasConn = await mongoose.createConnection(ATLAS_URI, {
      serverSelectionTimeoutMS: 10000,
    }).asPromise();
    console.log("✅ Connected to Atlas MongoDB successfully.");

    // Get list of collections from local database
    const localCollections = await localConn.db.listCollections().toArray();
    console.log(`\n📦 Found ${localCollections.length} collection(s) in local database:`, localCollections.map(c => c.name));

    if (localCollections.length === 0) {
      console.log("⚠️ No collections found in local database.");
      return;
    }

    for (const colInfo of localCollections) {
      const colName = colInfo.name;
      // Skip system collections if any
      if (colName.startsWith("system.")) continue;

      const localCol = localConn.db.collection(colName);
      const atlasCol = atlasConn.db.collection(colName);

      const docs = await localCol.find({}).toArray();
      console.log(`\n📄 [${colName}]: Found ${docs.length} document(s) locally.`);

      if (docs.length === 0) continue;

      // Migrate using bulkWrite or replaceOne with upsert to prevent duplicates
      const ops = docs.map((doc) => ({
        replaceOne: {
          filter: { _id: doc._id },
          replacement: doc,
          upsert: true,
        },
      }));

      const res = await atlasCol.bulkWrite(ops);
      console.log(`   ✅ [${colName}]: Upserted: ${res.upsertedCount}, Modified: ${res.modifiedCount}, Matched: ${res.matchedCount}`);
    }

    console.log("\n🎉 =========================================");
    console.log("🎉 Migration completed successfully!");
    console.log("🎉 =========================================");
  } catch (err) {
    console.error("\n❌ Migration failed with error:", err.message);
    if (err.message.includes("ECONNREFUSED") || err.message.includes("serverSelectionTimeoutMS")) {
      console.error("\n👉 Tip: Is your local MongoDB service running on 127.0.0.1:27017?");
    }
    process.exit(1);
  } finally {
    if (localConn) await localConn.close();
    if (atlasConn) await atlasConn.close();
    process.exit(0);
  }
}

migrate();
