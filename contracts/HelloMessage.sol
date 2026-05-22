// SPDX-License-Identifier: MIT
pragma solidity ^0.5.16;

// ADD THIS LINE - enables returning arrays from functions
pragma experimental ABIEncoderV2;

contract HelloMessage {

    // Current message
    string private message;
    address public owner;
    
    // Array to store ALL messages ever sent
    string[] public messageHistory;
    
    // Track who sent which messages
    mapping(address => string[]) public userMessages;

    event MessageUpdated(address indexed sender, string newMessage);

    constructor() public {
        owner = msg.sender;
        message = "Hello, Blockchain!";
        
        // Add the default message to history
        messageHistory.push(message);
        userMessages[owner].push(message);
    }

    // Write message - saves to current AND history
    function setMessage(string memory _message) public {
        message = _message;
        
        // Add to global history
        messageHistory.push(_message);
        
        // Add to user's personal history
        userMessages[msg.sender].push(_message);
        
        emit MessageUpdated(msg.sender, _message);
    }

    // Read current message
    function getMessage() public view returns (string memory) {
        return message;
    }
    
    // Get ALL messages ever stored
    function getAllMessages() public view returns (string[] memory) {
        return messageHistory;
    }
    
    // Get total count of messages
    function getTotalMessageCount() public view returns (uint256) {
        return messageHistory.length;
    }
    
    // Get messages sent by a specific address
    function getMessagesByAddress(address _user) public view returns (string[] memory) {
        return userMessages[_user];
    }
}