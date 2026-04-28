// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TransactionSecurity {

    enum Status { Pending, Approved, Rejected, Flagged }

    struct Transaction {
        uint id;
        address sender;
        address receiver;
        uint amount;
        Status status;
        uint timestamp;
        bool isFraud;
    }

    address public admin;
    uint public txCount;

    mapping(uint => Transaction) public transactions;
    mapping(address => bool) public validators;

    // EVENTS (for frontend listening)
    event TransactionCreated(uint id, address sender, address receiver, uint amount);
    event TransactionValidated(uint id, Status status);
    event FraudDetected(uint id);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only Admin");
        _;
    }

    modifier onlyValidator() {
        require(validators[msg.sender], "Only Validator");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // =========================
    // ADMIN FUNCTIONS
    // =========================
    function addValidator(address _validator) public onlyAdmin {
        validators[_validator] = true;
    }

    // =========================
    // USER FUNCTION
    // =========================
    function createTransaction(address _receiver, uint _amount) public {
        txCount++;

        bool fraud = detectFraud(_amount);

        transactions[txCount] = Transaction({
            id: txCount,
            sender: msg.sender,
            receiver: _receiver,
            amount: _amount,
            status: fraud ? Status.Flagged : Status.Pending,
            timestamp: block.timestamp,
            isFraud: fraud
        });

        if (fraud) {
            emit FraudDetected(txCount);
        }

        emit TransactionCreated(txCount, msg.sender, _receiver, _amount);
    }

    // =========================
    // VALIDATOR FUNCTION
    // =========================
    function validateTransaction(uint _id, bool approve) public onlyValidator {
        Transaction storage txn = transactions[_id];

        require(txn.id != 0, "Invalid Tx");
        require(txn.status == Status.Pending, "Already processed");

        if (approve) {
            txn.status = Status.Approved;
        } else {
            txn.status = Status.Rejected;
        }

        emit TransactionValidated(_id, txn.status);
    }

    // =========================
    // FRAUD DETECTION (BASIC)
    // =========================
    function detectFraud(uint _amount) internal pure returns (bool) {
        if (_amount > 10 ether) {
            return true; // simple rule
        }
        return false;
    }

    // =========================
    // GET ALL TRANSACTIONS
    // =========================
    function getAllTransactions() public view returns (Transaction[] memory) {
        Transaction[] memory all = new Transaction[](txCount);

        for (uint i = 1; i <= txCount; i++) {
            all[i - 1] = transactions[i];
        }

        return all;
    }
}