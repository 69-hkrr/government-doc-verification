export async function connectToFabric() {
  try {
    console.log("⏳ Connecting to Fabric...");

    // Wallet + connection profile setup
    ...

    console.log("Connected to Fabric network");
  } catch (error) {
    console.error("❌ Fabric connection failed:", error);
  }
}

