import json
import csv

# Load your JSON data
with open("simulation_results.json", "r") as file:
    data = json.load(file)

# Process and convert gasUsed from hex to decimal
processed = []
for entry in data:
    processed.append({
        "Entry": entry["entry"],
        "Block Number": entry["blockNumber"],
        "Gas Used": int(entry["gasUsed"], 16),  # hex → decimal
        "Transaction Hash": entry["transactionHash"],
        "Execution Time (ms)": entry["executionTimeMs"]
    })

# Save as a clean CSV
with open("simulation_results_clean.csv", "w", newline="") as file:
    writer = csv.DictWriter(file, fieldnames=processed[0].keys())
    writer.writeheader()
    writer.writerows(processed)

print("Clean CSV generated as simulation_results_clean.csv")
