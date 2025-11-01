// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract Faucet {
    // --- Config ---
    uint256 public constant MAX_WITHDRAW = 0.1 ether;
    uint256 public constant COOLDOWN = 1 hours;

    // --- Errors (gas efficient vs strings) ---
    error AmountTooHigh();
    error AmountZero();
    error CooldownActive(uint256 nextAllowedAt);
    error InsufficientFaucetBalance();

    // --- State ---
    mapping(address => uint256) public lastWithdrawAt;

    // --- Events ---
    event Withdraw(address indexed to, uint256 amount);
    event Funded(address indexed from, uint256 amount);

    /// @notice Withdraw up to MAX_WITHDRAW per call and respect per-address cooldown
    /// @param _amount Amount of ETH to withdraw

    function withdraw(uint256 _amount) public {
        if (_amount == 0) revert AmountZero();
        if (_amount > MAX_WITHDRAW) revert AmountTooHigh();
        if (address(this).balance < _amount) revert InsufficientFaucetBalance();

        uint256 last = lastWithdrawAt[msg.sender];
        require(block.timestamp >= last + COOLDOWN, "Wait for cooldown!");

        // Effects first (prevents reentrancy success)
        lastWithdrawAt[msg.sender] = block.timestamp;

        // Interaction
        (bool ok, ) = payable(msg.sender).call{value: _amount}("");
        require(ok, "ETH send failed");

        emit Withdraw(msg.sender, _amount);
    }

    /// @notice Accept ETH funding (anyone can top-up the faucet)

    receive() external payable {
        emit Funded(msg.sender, msg.value);
    }

    /// @notice Convenience view for UIs/tests
    function faucetBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
