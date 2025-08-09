// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Traceability {
    struct Farmer {
        uint256 id;
        address wallet;
        string name;
        string region;
        string cropType;
        string latitude;
        string longitude;
    }

    struct Batch {
        uint256 batchId;
        uint256 farmerId;
        string cropType;
        string harvestDate;
        string quality;
        string status;
    }

    struct LabResult {
        uint256 batchId;
        string parameter1;
        string value1;
        string parameter2;
        string value2;
        string reportHash;
    }

    struct Certificate {
        uint256 certificateId;
        uint256 batchId;
        string certifiedBy;
        string issueDate;
        string complianceStatus;
    }

    struct TraceabilityData {
        uint256 batchId;
        string date;
        string location;
        string qrHash;
        string traceUrl;
        string txHash;
    }

    mapping(uint256 => Farmer) public farmers;
    mapping(uint256 => Batch) public batches;
    mapping(uint256 => LabResult) public labResults;
    mapping(uint256 => Certificate) public certificates;
    mapping(uint256 => TraceabilityData) public traceability;

    event CropInitialized(uint256 indexed batchId);

    function initializeCropData(
        uint256 farmerId,
        string memory name,
        string memory region,
        string memory cropType,
        string memory latitude,
        string memory longitude,
        uint256 batchId,
        string memory harvestDate,
        string memory quality,
        string memory parameter1,
        string memory value1,
        string memory parameter2,
        string memory value2,
        string memory reportHash,
        uint256 certificateId,
        string memory certifiedBy,
        string memory issueDate,
        string memory complianceStatus,
        string memory date,
        string memory location,
        string memory qrHash,
        string memory traceUrl,
        string memory txHash
    ) public {
        require(bytes(name).length > 0, "Name cannot be empty");
        require(batchId > 0, "Invalid batch ID");
        
        farmers[farmerId] = Farmer({
            id: farmerId,
            wallet: msg.sender,
            name: name,
            region: region,
            cropType: cropType,
            latitude: latitude,
            longitude: longitude
        });

        batches[batchId] = Batch({
            batchId: batchId,
            farmerId: farmerId,
            cropType: cropType,
            harvestDate: harvestDate,
            quality: quality,
            status: "Harvested"
        });

        labResults[batchId] = LabResult({
            batchId: batchId,
            parameter1: parameter1,
            value1: value1,
            parameter2: parameter2,
            value2: value2,
            reportHash: reportHash
        });

        certificates[batchId] = Certificate({
            certificateId: certificateId,
            batchId: batchId,
            certifiedBy: certifiedBy,
            issueDate: issueDate,
            complianceStatus: complianceStatus
        });

        traceability[batchId] = TraceabilityData({
            batchId: batchId,
            date: date,
            location: location,
            qrHash: qrHash,
            traceUrl: traceUrl,
            txHash: txHash
        });

        emit CropInitialized(batchId);
    }
}