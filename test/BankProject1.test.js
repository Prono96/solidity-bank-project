// test/BankProject1.test.js
// Run with:  npx hardhat test

const { expect }        = require("chai");
const { ethers }        = require("hardhat");
const { parseEther }    = ethers;

// ─────────────────────────────────────────────────────────────
//  BankProject1 — full test suite
// ─────────────────────────────────────────────────────────────
describe("BankProject1", function () {

  let bank, owner, alice, bob;

  // Deploy a fresh contract before every test
  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();
    const Bank = await ethers.getContractFactory("BankProject1");
    bank = await Bank.deploy();
  });

  // ── Deployment ──────────────────────────────────────────────
  describe("Deployment", function () {
    it("should set the deployer as owner", async function () {
      expect(await bank.owner()).to.equal(owner.address);
    });

    it("should start with zero contract balance", async function () {
      expect(await bank.getContractBalance()).to.equal(0n);
    });
  });

  // ── Deposit ─────────────────────────────────────────────────
  describe("deposit()", function () {
    it("should accept ETH and update the caller's balance", async function () {
      await bank.connect(alice).deposit({ value: parseEther("1") });
      expect(await bank.connect(alice).getBalance()).to.equal(parseEther("1"));
    });

    it("should emit a Deposited event", async function () {
      await expect(bank.connect(alice).deposit({ value: parseEther("0.5") }))
        .to.emit(bank, "Deposited")
        .withArgs(alice.address, parseEther("0.5"));
    });

    it("should revert when deposit amount is zero", async function () {
      await expect(bank.connect(alice).deposit({ value: 0n }))
        .to.be.revertedWith("BankProject1: deposit amount must be greater than zero");
    });

    it("should accumulate multiple deposits", async function () {
      await bank.connect(alice).deposit({ value: parseEther("1") });
      await bank.connect(alice).deposit({ value: parseEther("2") });
      expect(await bank.connect(alice).getBalance()).to.equal(parseEther("3"));
    });
  });

  // ── Withdraw ─────────────────────────────────────────────────
  describe("withdraw()", function () {
    beforeEach(async function () {
      // Alice deposits 2 ETH before each withdrawal test
      await bank.connect(alice).deposit({ value: parseEther("2") });
    });

    it("should decrease the caller's balance", async function () {
      await bank.connect(alice).withdraw(parseEther("1"));
      expect(await bank.connect(alice).getBalance()).to.equal(parseEther("1"));
    });

    it("should emit a Withdrawn event", async function () {
      await expect(bank.connect(alice).withdraw(parseEther("1")))
        .to.emit(bank, "Withdrawn")
        .withArgs(alice.address, parseEther("1"));
    });

    it("should revert when amount exceeds balance", async function () {
      await expect(bank.connect(alice).withdraw(parseEther("5")))
        .to.be.revertedWith("BankProject1: insufficient balance");
    });

    it("should revert when amount is zero", async function () {
      await expect(bank.connect(alice).withdraw(0n))
        .to.be.revertedWith("BankProject1: withdrawal amount must be greater than zero");
    });

    it("should allow full withdrawal", async function () {
      await bank.connect(alice).withdraw(parseEther("2"));
      expect(await bank.connect(alice).getBalance()).to.equal(0n);
    });
  });

  // ── Transfer ─────────────────────────────────────────────────
  describe("transfer()", function () {
    beforeEach(async function () {
      await bank.connect(alice).deposit({ value: parseEther("3") });
    });

    it("should move funds from sender to recipient", async function () {
      await bank.connect(alice).transfer(bob.address, parseEther("1"));
      expect(await bank.connect(alice).getBalance()).to.equal(parseEther("2"));
      expect(await bank.connect(bob).getBalance()).to.equal(parseEther("1"));
    });

    it("should emit a TransferMade event", async function () {
      await expect(bank.connect(alice).transfer(bob.address, parseEther("1")))
        .to.emit(bank, "TransferMade")
        .withArgs(alice.address, bob.address, parseEther("1"));
    });

    it("should revert transfer to zero address", async function () {
      await expect(bank.connect(alice).transfer(ethers.ZeroAddress, parseEther("1")))
        .to.be.revertedWith("BankProject1: cannot transfer to zero address");
    });

    it("should revert self-transfer", async function () {
      await expect(bank.connect(alice).transfer(alice.address, parseEther("1")))
        .to.be.revertedWith("BankProject1: cannot transfer to yourself");
    });

    it("should revert when amount exceeds balance", async function () {
      await expect(bank.connect(alice).transfer(bob.address, parseEther("10")))
        .to.be.revertedWith("BankProject1: insufficient balance");
    });
  });

  // ── Owner-only functions ──────────────────────────────────────
  describe("Owner-only functions", function () {
    it("getBalanceOf() should return the correct balance for any address", async function () {
      await bank.connect(alice).deposit({ value: parseEther("2") });
      expect(await bank.connect(owner).getBalanceOf(alice.address))
        .to.equal(parseEther("2"));
    });

    it("getBalanceOf() should revert for non-owners", async function () {
      await expect(bank.connect(alice).getBalanceOf(bob.address))
        .to.be.revertedWith("BankProject1: caller is not the owner");
    });

    it("getContractBalance() should reflect total deposits minus withdrawals", async function () {
      await bank.connect(alice).deposit({ value: parseEther("2") });
      await bank.connect(bob).deposit({ value: parseEther("1") });
      await bank.connect(alice).withdraw(parseEther("0.5"));
      expect(await bank.getContractBalance()).to.equal(parseEther("2.5"));
    });
  });
});

// ─────────────────────────────────────────────────────────────
//  ForLoop — full test suite
// ─────────────────────────────────────────────────────────────
describe("ForLoop", function () {

  let forLoop, owner, addr1, addr2, addr3;

  beforeEach(async function () {
    [owner, addr1, addr2, addr3] = await ethers.getSigners();
    const ForLoop = await ethers.getContractFactory("ForLoop");
    forLoop = await ForLoop.deploy();
  });

  // ── addAccount ─────────────────────────────────────────────
  describe("addAccount()", function () {
    it("should add a single account", async function () {
      await forLoop.addAccount(addr1.address, "Alice", parseEther("1"));
      expect(await forLoop.getTotalAccounts()).to.equal(1n);
    });

    it("should store correct account details", async function () {
      await forLoop.addAccount(addr1.address, "Alice", parseEther("1"));
      const account = await forLoop.getAccountByAddress(addr1.address);
      expect(account.name).to.equal("Alice");
      expect(account.balance).to.equal(parseEther("1"));
      expect(account.isActive).to.be.true;
    });

    it("should emit AccountAdded event", async function () {
      await expect(forLoop.addAccount(addr1.address, "Alice", parseEther("1")))
        .to.emit(forLoop, "AccountAdded")
        .withArgs(addr1.address, "Alice", parseEther("1"));
    });

    it("should revert duplicate account registration", async function () {
      await forLoop.addAccount(addr1.address, "Alice", parseEther("1"));
      await expect(forLoop.addAccount(addr1.address, "Alice2", parseEther("2")))
        .to.be.revertedWith("ForLoop: account already exists");
    });

    it("should revert zero address", async function () {
      await expect(forLoop.addAccount(ethers.ZeroAddress, "Zero", 0n))
        .to.be.revertedWith("ForLoop: zero address not allowed");
    });

    it("should revert empty name", async function () {
      await expect(forLoop.addAccount(addr1.address, "", 100n))
        .to.be.revertedWith("ForLoop: name cannot be empty");
    });
  });

  // ── addAccountsBatch (for loop) ─────────────────────────────
  describe("addAccountsBatch()", function () {
    it("should add multiple accounts using a for loop", async function () {
      await forLoop.addAccountsBatch(
        [addr1.address, addr2.address, addr3.address],
        ["Alice", "Bob", "Charlie"],
        [parseEther("1"), parseEther("2"), parseEther("3")]
      );
      expect(await forLoop.getTotalAccounts()).to.equal(3n);
    });

    it("should emit BatchAdded with the correct count", async function () {
      await expect(forLoop.addAccountsBatch(
        [addr1.address, addr2.address],
        ["Alice", "Bob"],
        [100n, 200n]
      )).to.emit(forLoop, "BatchAdded").withArgs(2n);
    });

    it("should revert when array lengths differ", async function () {
      await expect(forLoop.addAccountsBatch(
        [addr1.address, addr2.address],
        ["Alice"],          // only 1 name for 2 addresses
        [100n, 200n]
      )).to.be.revertedWith("ForLoop: array lengths must match");
    });

    it("should revert when arrays are empty", async function () {
      await expect(forLoop.addAccountsBatch([], [], []))
        .to.be.revertedWith("ForLoop: must provide at least one account");
    });
  });

  // ── getTotalBalance ─────────────────────────────────────────
  describe("getTotalBalance()", function () {
    it("should correctly sum all account balances", async function () {
      await forLoop.addAccountsBatch(
        [addr1.address, addr2.address, addr3.address],
        ["Alice", "Bob", "Charlie"],
        [parseEther("1"), parseEther("2"), parseEther("3")]
      );
      expect(await forLoop.getTotalBalance()).to.equal(parseEther("6"));
    });

    it("should return zero when no accounts exist", async function () {
      expect(await forLoop.getTotalBalance()).to.equal(0n);
    });
  });

  // ── getAllAccounts ──────────────────────────────────────────
  describe("getAllAccounts()", function () {
    it("should return all accounts as an array", async function () {
      await forLoop.addAccountsBatch(
        [addr1.address, addr2.address],
        ["Alice", "Bob"],
        [100n, 200n]
      );
      const all = await forLoop.getAllAccounts();
      expect(all.length).to.equal(2);
      expect(all[0].name).to.equal("Alice");
      expect(all[1].name).to.equal("Bob");
    });
  });
});
