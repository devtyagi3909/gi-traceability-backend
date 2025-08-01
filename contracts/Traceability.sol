// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Traceability {
    uint256 public farmerCount = 0;
    uint256 public batchCount = 0;

    struct Farmer {
        uint256 id;
        address wallet;
        string name;
        string region;
        string crop;
        string latitude;
        string longitude;
    }

    struct Batch {
        uint256 batchId;
        uint256 farmerId;
        string harvestDate;
        string quality;
        string status;
        address currentOwner;
    }

    mapping(uint256 => Farmer) public farmers;
    mapping(uint256 => Batch) public batches;

    event FarmerRegistered(uint256 farmerId, string name);
    event HarvestLogged(uint256 batchId, uint256 farmerId);
    event OwnershipTransferred(uint256 batchId, address newOwner);

    function registerFarmer(
        string memory _name,
        string memory _region,
        string memory _crop,
        string memory _latitude,
        string memory _longitude
    ) public {
        farmerCount++;
        farmers[farmerCount] = Farmer(
            farmerCount,
            msg.sender,
            _name,
            _region,
            _crop,
            _latitude,
            _longitude
        );
        emit FarmerRegistered(farmerCount, _name);
    }

    function logHarvest(
        uint256 _farmerId,
        string memory _harvestDate,
        string memory _quality
    ) public {
        require(farmers[_farmerId].wallet == msg.sender, "Not the registered farmer");
        batchCount++;
        batches[batchCount] = Batch(
            batchCount,
            _farmerId,
            _harvestDate,
            _quality,
            "Harvested",
            msg.sender
        );
        emit HarvestLogged(batchCount, _farmerId);
    }

    function transferBatch(uint256 _batchId, address _newOwner) public {
        require(batches[_batchId].currentOwner == msg.sender, "Not the batch owner");
        batches[_batchId].currentOwner = _newOwner;
        batches[_batchId].status = "Transferred";
        emit OwnershipTransferred(_batchId, _newOwner);
    }

    function getFarmer(uint256 _farmerId) public view returns (
        string memory, string memory, string memory, string memory, string memory
    ) {
        Farmer memory f = farmers[_farmerId];
        return (f.name, f.region, f.crop, f.latitude, f.longitude);
    }

    function getBatch(uint256 _batchId) public view returns (
        uint256, uint256, string memory, string memory, string memory, address
    ) {
        Batch memory b = batches[_batchId];
        return (b.batchId, b.farmerId, b.harvestDate, b.quality, b.status, b.currentOwner);
    }
}
