// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ForLoop
 * @notice Demonstrates dynamic arrays, structs, and for-loop iteration in Solidity.
 *         Shares the same Account struct used in BankProject1.
 */
contract ForLoop {

    // ─────────────────────────────────────────────
    // Struct definition
    // ─────────────────────────────────────────────

    /**
     * @dev Represents a single bank account entry.
     *      Reused / mirrors the concept from BankProject1.
     */
    struct Account {
        address accountAddress; // wallet address of the account holder
        string  name;           // human-readable name for the holder
        uint256 balance;        // initial balance in wei
        bool    isActive;       // whether the account is currently active
    }

    // ─────────────────────────────────────────────
    // State variables
    // ─────────────────────────────────────────────

    /// @dev Dynamic array that stores all registered Account structs
    Account[] public accounts;

    /// @dev Quick lookup: address → index in the accounts array
    mapping(address => uint256) private addressToIndex;

    /// @dev Tracks whether an address has already been registered
    mapping(address => bool) private isRegistered;

    // ─────────────────────────────────────────────
    // Events
    // ─────────────────────────────────────────────

    event AccountAdded(address indexed accountAddress, string name, uint256 balance);
    event BatchAdded(uint256 count);

    // ─────────────────────────────────────────────
    // Core functions
    // ─────────────────────────────────────────────

    /**
     * @notice Add a single account to the accounts array.
     * @param  _address The wallet address of the account holder.
     * @param  _name    Display name of the account holder.
     * @param  _balance Initial balance to record (in wei).
     */
    function addAccount(
        address _address,
        string  memory _name,
        uint256 _balance
    ) public {
        require(_address != address(0),      "ForLoop: zero address not allowed");
        require(bytes(_name).length > 0,     "ForLoop: name cannot be empty");
        require(!isRegistered[_address],     "ForLoop: account already exists");

        // Store the current length as the index before pushing
        addressToIndex[_address] = accounts.length;
        isRegistered[_address]   = true;

        // Push new Account struct into the dynamic array
        accounts.push(Account({
            accountAddress: _address,
            name:           _name,
            balance:        _balance,
            isActive:       true
        }));

        emit AccountAdded(_address, _name, _balance);
    }

    /**
     * @notice Batch-add multiple accounts using a for loop.
     * @dev    All three arrays must have the same length.
     * @param  _addresses Array of wallet addresses.
     * @param  _names     Array of display names (matching index order).
     * @param  _balances  Array of initial balances in wei (matching index order).
     */
    function addAccountsBatch(
        address[] memory _addresses,
        string[]  memory _names,
        uint256[] memory _balances
    ) external {
        // Validate that all input arrays are the same length
        require(
            _addresses.length == _names.length &&
            _names.length     == _balances.length,
            "ForLoop: array lengths must match"
        );
        require(_addresses.length > 0, "ForLoop: must provide at least one account");

        // ── For loop: iterate over every entry and register it ──
        for (uint256 i = 0; i < _addresses.length; i++) {
            addAccount(_addresses[i], _names[i], _balances[i]);
        }

        emit BatchAdded(_addresses.length);
    }

    // ─────────────────────────────────────────────
    // Utility / view functions
    // ─────────────────────────────────────────────

    /**
     * @notice Returns the total number of registered accounts.
     */
    function getTotalAccounts() external view returns (uint256) {
        return accounts.length;
    }

    /**
     * @notice Retrieve a single account by its array index.
     * @param  _index Position in the accounts array.
     */
    function getAccountByIndex(uint256 _index) external view returns (Account memory) {
        require(_index < accounts.length, "ForLoop: index out of bounds");
        return accounts[_index];
    }

    /**
     * @notice Retrieve an account by its wallet address.
     * @param  _address The address to look up.
     */
    function getAccountByAddress(address _address) external view returns (Account memory) {
        require(isRegistered[_address], "ForLoop: account not found");
        return accounts[addressToIndex[_address]];
    }

    /**
     * @notice Returns all accounts in the array.
     * @dev    Avoid calling this on-chain with very large arrays (gas cost).
     */
    function getAllAccounts() external view returns (Account[] memory) {
        return accounts;
    }

    /**
     * @notice Uses a for loop to sum up all account balances.
     * @return total The combined balance of every registered account.
     */
    function getTotalBalance() external view returns (uint256 total) {
        for (uint256 i = 0; i < accounts.length; i++) {
            total += accounts[i].balance;
        }
        // `total` is returned automatically (named return variable)
    }
}
