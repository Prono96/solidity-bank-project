// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title BankProject1
 * @notice A simple on-chain bank that supports deposits, withdrawals,
 *         and balance tracking per account (address).
 * @dev    All state is stored on-chain; no external oracle or token is needed.
 */
contract BankProject1 {

    // ─────────────────────────────────────────────
    // State variables
    // ─────────────────────────────────────────────

    /// @dev Owner of the contract (set once at deployment)
    address public owner;

    /// @dev Tracks the ETH balance (in wei) for every depositor
    mapping(address => uint256) private balances;

    // ─────────────────────────────────────────────
    // Events  (emitted so front-ends / tests can listen)
    // ─────────────────────────────────────────────

    event Deposited(address indexed account, uint256 amount);
    event Withdrawn(address indexed account, uint256 amount);
    event TransferMade(address indexed from, address indexed to, uint256 amount);

    // ─────────────────────────────────────────────
    // Modifiers
    // ─────────────────────────────────────────────

    /// @dev Restricts a function to the contract owner only
    modifier onlyOwner() {
        require(msg.sender == owner, "BankProject1: caller is not the owner");
        _;
    }

    /// @dev Ensures the caller has enough balance before proceeding
    modifier hasSufficientBalance(uint256 _amount) {
        require(balances[msg.sender] >= _amount, "BankProject1: insufficient balance");
        _;
    }

    // ─────────────────────────────────────────────
    // Constructor
    // ─────────────────────────────────────────────

    constructor() {
        owner = msg.sender; // deployer becomes the owner
    }

    // ─────────────────────────────────────────────
    // Core banking functions
    // ─────────────────────────────────────────────

    /**
     * @notice Deposit ETH into the bank.
     * @dev    msg.value is the amount sent with the transaction (in wei).
     */
    function deposit() external payable {
        require(msg.value > 0, "BankProject1: deposit amount must be greater than zero");

        balances[msg.sender] += msg.value;

        emit Deposited(msg.sender, msg.value);
    }

    /**
     * @notice Withdraw a specific amount of ETH from your account.
     * @param  _amount Amount to withdraw in wei.
     */
    function withdraw(uint256 _amount) external hasSufficientBalance(_amount) {
        require(_amount > 0, "BankProject1: withdrawal amount must be greater than zero");

        // Update state BEFORE transferring (prevents re-entrancy)
        balances[msg.sender] -= _amount;

        (bool success, ) = payable(msg.sender).call{value: _amount}("");
        require(success, "BankProject1: ETH transfer failed");

        emit Withdrawn(msg.sender, _amount);
    }

    /**
     * @notice Transfer funds from your account to another account within the bank.
     * @param  _to     Recipient address (must be a valid non-zero address).
     * @param  _amount Amount to transfer in wei.
     */
    function transfer(address _to, uint256 _amount)
        external
        hasSufficientBalance(_amount)
    {
        require(_to != address(0), "BankProject1: cannot transfer to zero address");
        require(_to != msg.sender,  "BankProject1: cannot transfer to yourself");
        require(_amount > 0,        "BankProject1: transfer amount must be greater than zero");

        balances[msg.sender] -= _amount;
        balances[_to]        += _amount;

        emit TransferMade(msg.sender, _to, _amount);
    }

    // ─────────────────────────────────────────────
    // View / pure functions (read-only, no gas for external callers)
    // ─────────────────────────────────────────────

    /**
     * @notice Returns the ETH balance (wei) of the calling address.
     */
    function getBalance() external view returns (uint256) {
        return balances[msg.sender];
    }

    /**
     * @notice Owner-only: inspect the balance of any account.
     * @param  _account The address to look up.
     */
    function getBalanceOf(address _account) external view onlyOwner returns (uint256) {
        return balances[_account];
    }

    /**
     * @notice Returns total ETH held by the contract.
     */
    function getContractBalance() external view onlyOwner returns (uint256) {
        return address(this).balance;
    }
}
