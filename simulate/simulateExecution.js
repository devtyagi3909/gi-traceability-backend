const Traceability = artifacts.require("Traceability");
const fs = require("fs");

module.exports = async function (callback) {
  try {
    const instance = await Traceability.deployed();
    const web3 = Traceability.web3;

    let results = [];
    let startTime = Date.now();

    console.log("🚀 Starting simulation of 10,000 entries with metrics tracking...");

    for (let i = 1; i <= 10000; i++) {
      const txStart = Date.now();

      const tx = await instance.initializeCropData(
        i, // farmerId
        "Farmer " + i, // name
        "Erode", // region
        "Turmeric", // cropType
        "11.3400", // latitude
        "77.7200", // longitude
        i, // batchId
        "2025-08-01", // harvestDate
        "Grade A", // quality
        "Moisture", // parameter1
        "12%", // value1
        "Curcumin", // parameter2
        "7%", // value2
        "QmHashReport" + i, // reportHash
        i, // certificateId
        "AgriCert", // certifiedBy
        "2025-08-05", // issueDate
        "Compliant", // complianceStatus
        "2025-08-06", // date
        "Erode Farm", // location
        "QmQRHash" + i, // qrHash
        "https://trace.example.com/" + i, // traceUrl
        "0xFakeTxHash" + i // txHash
      );

      const txEnd = Date.now();
      const txReceipt = await web3.eth.getTransactionReceipt(tx.tx);

      results.push({
        entry: i,
        blockNumber: txReceipt.blockNumber,
        gasUsed: txReceipt.gasUsed,
        transactionHash: tx.tx,
        executionTimeMs: txEnd - txStart
      });

      if (i % 100 === 0) console.log(`✅ ${i} entries simulated`);
    }

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    console.log("⏱️ Total simulation time:", totalTime / 1000, "seconds");

    // Write to JSON
    fs.writeFileSync("simulation_results.json", JSON.stringify(results, null, 2));
    console.log("📄 simulation_results.json written successfully");

    callback();
  } catch (error) {
    console.error("❌ Simulation failed:", error);
    callback(error);
  }
};
